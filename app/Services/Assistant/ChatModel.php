<?php

namespace App\Services\Assistant;

/**
 * One request to the language model. Bound to ClaudeChatModel; tests bind a fake.
 *
 * respond() returns:
 *   stop_reason: end_turn | tool_use | max_tokens | refusal | ...
 *   content:     the assistant content exactly as received, to send back unchanged on the next request
 *   text:        the text blocks joined
 *   tool_uses:   list of ['id' => string, 'name' => string, 'input' => array]
 */
interface ChatModel
{
    /**
     * @param  list<array<string, mixed>>  $system
     * @param  list<array<string, mixed>>  $tools
     * @param  list<array<string, mixed>>  $messages
     * @return array{stop_reason: ?string, content: mixed, text: string, tool_uses: list<array{id: string, name: string, input: array}>}
     */
    public function respond(array $system, array $tools, array $messages): array;
}
