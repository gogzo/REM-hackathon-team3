<?php

namespace App\Services\Assistant;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;

/**
 * Google Gemini (generateContent with function calling) over the REST API. The key stays on the server
 * (.env); the browser never sees it.
 */
class GeminiChatModel implements ChatModel
{
    private const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent';

    /** Finish reasons that mean Google's filters stopped the answer. */
    private const BLOCKED = ['SAFETY', 'RECITATION', 'BLOCKLIST', 'PROHIBITED_CONTENT', 'SPII', 'IMAGE_SAFETY'];

    public function respond(string $instructions, string $context, array $tools, array $messages): array
    {
        $key = config('services.gemini.key');
        if (! $key) {
            throw new ModelUnavailable('GEMINI_API_KEY is not set.');
        }

        $body = [
            // The fixed instructions come first, so Google's implicit cache can reuse them between requests.
            'systemInstruction' => ['parts' => [['text' => $instructions], ['text' => $context]]],
            'contents' => $this->contents($messages),
            'tools' => [['functionDeclarations' => array_map(fn ($t) => array_filter([
                'name' => $t['name'],
                'description' => $t['description'],
                'parameters' => $t['parameters'] ?? null,
            ]), $tools)]],
            'generationConfig' => ['maxOutputTokens' => 8192],
        ];

        try {
            $response = Http::withHeaders(['x-goog-api-key' => $key])
                ->acceptJson()
                ->timeout(60)
                ->retry(2, 1000, fn ($e) => $e instanceof ConnectionException
                    || ($e instanceof RequestException && in_array($e->response->status(), [429, 500, 502, 503, 504], true)), throw: false)
                ->post(sprintf(self::ENDPOINT, rawurlencode(config('services.gemini.model'))), $body);
        } catch (ConnectionException $e) {
            throw new ModelUnavailable('Gemini could not be reached: '.$e->getMessage(), previous: $e);
        }

        if ($response->status() === 429) {
            throw new ModelBusy($this->describe($response));
        }
        if ($response->failed()) {
            throw new ModelUnavailable($this->describe($response));
        }

        return $this->parse($response->json());
    }

    /** Neutral messages → Gemini contents (roles "user" and "model"). */
    private function contents(array $messages): array
    {
        $contents = [];
        foreach ($messages as $m) {
            $contents[] = match ($m['role']) {
                'user' => ['role' => 'user', 'parts' => [['text' => $m['content']]]],
                // A turn from this request goes back unchanged: it carries Gemini's thought signatures.
                'assistant' => ['role' => 'model', 'parts' => $m['raw'] ?? [['text' => $m['content']]]],
                'tool' => ['role' => 'user', 'parts' => array_map(fn ($r) => ['functionResponse' => array_filter([
                    'id' => str_starts_with($r['id'], 'local_') ? null : $r['id'],
                    'name' => $r['name'],
                    'response' => $r['result'] === [] ? (object) [] : $r['result'],
                ], fn ($v) => $v !== null)], $m['results'])],
            };
        }

        return $contents;
    }

    private function parse(array $data): array
    {
        $candidate = $data['candidates'][0] ?? null;
        if (! $candidate) {
            // No candidate at all: the prompt itself was blocked.
            return ['stop_reason' => 'refusal', 'raw' => [], 'text' => '', 'tool_uses' => []];
        }

        $parts = $candidate['content']['parts'] ?? [];
        $text = '';
        $toolUses = [];
        foreach ($parts as $i => $part) {
            if (isset($part['functionCall'])) {
                $toolUses[] = [
                    'id' => $part['functionCall']['id'] ?? 'local_'.$i,
                    'name' => $part['functionCall']['name'],
                    'input' => (array) ($part['functionCall']['args'] ?? []),
                ];
            } elseif (isset($part['text']) && empty($part['thought'])) {
                $text .= $part['text'];
            }
        }

        $finish = $candidate['finishReason'] ?? 'STOP';
        $stop = match (true) {
            $toolUses !== [] => 'tool_use',
            in_array($finish, self::BLOCKED, true) => 'refusal',
            $finish === 'MAX_TOKENS' => 'max_tokens',
            default => 'end_turn',
        };

        return ['stop_reason' => $stop, 'raw' => $parts, 'text' => $text, 'tool_uses' => $toolUses];
    }

    private function describe(Response $response): string
    {
        $error = $response->json('error');

        return sprintf('Gemini HTTP %d %s: %s', $response->status(), $error['status'] ?? '', $error['message'] ?? substr($response->body(), 0, 300));
    }
}
