<?php

namespace App\Services\Assistant;

use App\Models\User;
use App\Services\Auditor;
use App\Services\PlanCalculator;
use App\Services\PlanRules;
use Illuminate\Contracts\Session\Session;

/**
 * REM Помошник: one chat turn for the signed-in investor. Runs the tool loop on the server; the tools are
 * scoped to that investor. The conversation is kept in the investor's own session (text only), so the
 * browser sends just the new message and cannot rewrite earlier turns.
 */
class Assistant
{
    public const SESSION_KEY = 'assistant.history';

    /** Text turns kept for context (user + assistant). */
    private const HISTORY = 20;

    /** Model requests per chat turn, tool calls included. */
    private const MAX_STEPS = 8;

    public function __construct(
        private ChatModel $model,
        private PlanCalculator $calculator,
        private PlanRules $rules,
        private Auditor $auditor,
    ) {}

    /** @return array{reply: string, actions: list<array<string, mixed>>} */
    public function reply(User $user, Session $session, string $message, ?string $currentPage): array
    {
        $history = $session->get(self::SESSION_KEY, []);
        $history[] = ['role' => 'user', 'content' => $message];

        $tools = new AssistantTools($user, $this->calculator, $this->rules, $this->auditor);
        $messages = $history;
        $system = $this->system($user, $currentPage);
        $reply = null;

        for ($step = 0; $step < self::MAX_STEPS; $step++) {
            $response = $this->model->respond($system, AssistantTools::definitions(), $messages);

            if ($response['stop_reason'] === 'refusal') {
                $reply = __('assistant.refusal');
                break;
            }

            if ($response['stop_reason'] !== 'tool_use' || $response['tool_uses'] === []) {
                $reply = trim($response['text']);
                break;
            }

            // All results of one step go back in a single user message.
            $results = [];
            foreach ($response['tool_uses'] as $use) {
                $result = $tools->run($use['name'], $use['input']);
                $results[] = [
                    'type' => 'tool_result',
                    'toolUseID' => $use['id'],
                    'content' => json_encode($result, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRESERVE_ZERO_FRACTION),
                    'isError' => isset($result['error']),
                ];
            }
            $messages[] = ['role' => 'assistant', 'content' => $response['content']];
            $messages[] = ['role' => 'user', 'content' => $results];
        }

        $reply = $reply ?: __('assistant.no_answer');

        $history[] = ['role' => 'assistant', 'content' => $reply];
        $session->put(self::SESSION_KEY, $this->trim($history));

        return ['reply' => $reply, 'actions' => $tools->actions()];
    }

    /** @return list<array{role: string, text: string}> what was said so far, to show after a page reload */
    public function history(Session $session): array
    {
        return array_map(fn ($m) => ['role' => $m['role'], 'text' => $m['content']], $session->get(self::SESSION_KEY, []));
    }

    public function forget(Session $session): void
    {
        $session->forget(self::SESSION_KEY);
    }

    /**
     * The fixed instructions first (cached across requests and investors), then this investor's facts.
     *
     * @return list<array<string, mixed>>
     */
    private function system(User $user, ?string $currentPage): array
    {
        $plan = $user->investmentPlan;
        $capital = $user->capital;

        $context = implode("\n", [
            'INVESTOR CONTEXT',
            'Investor name: '.$user->name,
            'Interface language: '.app()->getLocale(),
            'Capital set by REM: '.($capital ? $capital.' €' : 'none'),
            'Plan status: '.($plan?->status->value ?? 'none'),
            'Plan submitted at: '.($plan?->submitted_at?->toDateString() ?? '-'),
            'Plan reviewed at: '.($plan?->reviewed_at?->toDateString() ?? '-'),
            'Demo mode: '.(config('portal.demo') ? 'true' : 'false'),
            'Today: '.now()->toDateString(),
            'Current page: '.($currentPage ?: 'unknown'),
        ]);

        return [
            ['type' => 'text', 'text' => self::instructions(), 'cacheControl' => ['type' => 'ephemeral']],
            ['type' => 'text', 'text' => $context],
        ];
    }

    public static function instructions(): string
    {
        static $text = null;

        return $text ??= (string) file_get_contents(resource_path('prompts/assistant.txt'));
    }

    /** Keeps the last turns, always starting with a user turn. */
    private function trim(array $history): array
    {
        $history = array_slice($history, -self::HISTORY);
        while ($history !== [] && $history[0]['role'] !== 'user') {
            array_shift($history);
        }

        return array_values($history);
    }
}
