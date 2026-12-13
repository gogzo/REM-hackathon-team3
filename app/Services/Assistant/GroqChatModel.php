<?php

namespace App\Services\Assistant;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;

/**
 * Groq (OpenAI-compatible chat completions with tool calling) over the REST API. The key stays on the
 * server (.env); the browser never sees it.
 */
class GroqChatModel implements ChatModel
{
    private const ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';

    public function respond(string $instructions, string $context, array $tools, array $messages): array
    {
        $key = config('services.groq.key');
        if (! $key) {
            throw new ModelUnavailable('GROQ_API_KEY is not set.');
        }

        $body = [
            'model' => config('services.groq.model'),
            // The fixed instructions come first and never change, so the prefix stays the same between requests.
            'messages' => [['role' => 'system', 'content' => $instructions."\n\n".$context], ...$this->messages($messages)],
            'tools' => array_map(fn ($t) => ['type' => 'function', 'function' => [
                'name' => $t['name'],
                'description' => $t['description'],
                'parameters' => $t['parameters'] ?? ['type' => 'object', 'properties' => (object) []],
            ]], $tools),
            'tool_choice' => 'auto',
            'max_completion_tokens' => 4096,
        ];

        try {
            $response = Http::withToken($key)
                ->acceptJson()
                ->timeout(60)
                ->retry(2, 1000, fn ($e) => $e instanceof ConnectionException || ($e instanceof RequestException && (
                    in_array($e->response->status(), [429, 500, 502, 503, 504], true)
                    // The model wrote a tool call Groq could not parse: asking again usually works.
                    || $e->response->json('error.code') === 'tool_use_failed'
                )), throw: false)
                ->post(self::ENDPOINT, $body);
        } catch (ConnectionException $e) {
            throw new ModelUnavailable('Groq could not be reached: '.$e->getMessage(), previous: $e);
        }

        if ($response->failed()) {
            throw new ModelUnavailable($this->describe($response));
        }

        return $this->parse($response->json());
    }

    /** Neutral messages → OpenAI-style chat messages. */
    private function messages(array $messages): array
    {
        $out = [];
        foreach ($messages as $m) {
            if ($m['role'] === 'tool') {
                foreach ($m['results'] as $r) {
                    $out[] = [
                        'role' => 'tool',
                        'tool_call_id' => $r['id'],
                        'content' => json_encode($r['result'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRESERVE_ZERO_FRACTION),
                    ];
                }
            } elseif ($m['role'] === 'assistant' && isset($m['raw'])) {
                $out[] = $m['raw'];
            } else {
                $out[] = ['role' => $m['role'], 'content' => $m['content']];
            }
        }

        return $out;
    }

    private function parse(array $data): array
    {
        $choice = $data['choices'][0] ?? [];
        $message = $choice['message'] ?? [];

        $toolUses = [];
        foreach ($message['tool_calls'] ?? [] as $call) {
            $input = json_decode($call['function']['arguments'] ?? '{}', true);
            $toolUses[] = ['id' => $call['id'], 'name' => $call['function']['name'], 'input' => is_array($input) ? $input : []];
        }

        // Sent back as-is in the next request of this turn; only the fields the API accepts as input.
        $raw = array_filter([
            'role' => 'assistant',
            'content' => $message['content'] ?? null,
            'tool_calls' => $message['tool_calls'] ?? null,
        ], fn ($v) => $v !== null);
        if (! isset($raw['content'])) {
            $raw['content'] = '';
        }

        $stop = match (true) {
            $toolUses !== [] => 'tool_use',
            ($choice['finish_reason'] ?? null) === 'content_filter' => 'refusal',
            ($choice['finish_reason'] ?? null) === 'length' => 'max_tokens',
            default => 'end_turn',
        };

        return ['stop_reason' => $stop, 'raw' => $raw, 'text' => (string) ($message['content'] ?? ''), 'tool_uses' => $toolUses];
    }

    private function describe(Response $response): string
    {
        $error = $response->json('error');

        return sprintf('Groq HTTP %d %s: %s', $response->status(), $error['code'] ?? '', $error['message'] ?? substr($response->body(), 0, 300));
    }
}
