<?php

namespace App\Services\Assistant;

use Anthropic\Client;

/**
 * The Claude Messages API through the official PHP SDK. The key stays on the server (.env); the browser
 * never sees it.
 */
class ClaudeChatModel implements ChatModel
{
    private ?Client $client = null;

    public function respond(array $system, array $tools, array $messages): array
    {
        $message = $this->client()->beta->messages->create(
            model: config('services.anthropic.model'),
            maxTokens: 16000,
            system: $system,
            tools: $tools,
            messages: $messages,
            // Explanations and small calculations: medium effort is enough and keeps replies quick.
            outputConfig: ['effort' => config('services.anthropic.effort')],
            // If the model declines on policy grounds, the API retries on its recommended fallback model.
            fallbacks: 'default',
            betas: ['server-side-fallback-2026-07-01'],
        );

        $text = '';
        $toolUses = [];
        foreach ($message->content as $block) {
            if ($block->type === 'text') {
                $text .= $block->text;
            } elseif ($block->type === 'tool_use') {
                $toolUses[] = ['id' => $block->id, 'name' => $block->name, 'input' => (array) $block->input];
            }
        }

        return [
            'stop_reason' => $message->stopReason,
            'content' => $message->content,
            'text' => $text,
            'tool_uses' => $toolUses,
        ];
    }

    private function client(): Client
    {
        // Without a key in config the SDK reads ANTHROPIC_API_KEY or an `ant auth login` profile itself.
        $key = config('services.anthropic.key');

        return $this->client ??= new Client(apiKey: $key ?: null, requestOptions: ['timeout' => 60.0, 'maxRetries' => 2]);
    }
}
