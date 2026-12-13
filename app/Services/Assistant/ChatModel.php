<?php

namespace App\Services\Assistant;

/**
 * One request to the language model. Bound to GroqChatModel or GeminiChatModel (ASSISTANT_PROVIDER); tests bind a fake.
 *
 * $messages is provider-neutral; each entry is one of:
 *   ['role' => 'user', 'content' => string]
 *   ['role' => 'assistant', 'content' => string]          an earlier answer (text only)
 *   ['role' => 'assistant', 'raw' => mixed]               this turn's model output, exactly as respond() returned it
 *   ['role' => 'tool', 'results' => list<array{id: string, name: string, result: array}>]
 *
 * respond() returns:
 *   stop_reason: end_turn | tool_use | max_tokens | refusal
 *   raw:         the model's output, to send back unchanged in the next request of this turn
 *   text:        the text parts joined
 *   tool_uses:   list of ['id' => string, 'name' => string, 'input' => array]
 *
 * @throws ModelUnavailable when the model cannot be reached or rejects the request
 */
interface ChatModel
{
    /**
     * @param  list<array{name: string, description: string, parameters?: array}>  $tools
     * @param  list<array<string, mixed>>  $messages
     * @return array{stop_reason: string, raw: mixed, text: string, tool_uses: list<array{id: string, name: string, input: array}>}
     */
    public function respond(string $instructions, string $context, array $tools, array $messages): array;
}
