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

    /** Text turns kept in the session (user + assistant), shown again after a reload. */
    private const HISTORY = 20;

    /** Of those, the turns sent to the model as context, and how long an earlier answer may be there. */
    private const CONTEXT_TURNS = 10;

    private const CONTEXT_CHARS = 1200;

    /**
     * Seconds one chat turn may spend before the assistant stops and asks the investor to try again.
     * Free tiers make the services wait for their per-minute limits; this keeps a turn inside a web
     * server's time limit.
     */
    private const TIME_BUDGET = 45;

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
        // Recent turns only, earlier answers shortened: every token counts against the service's limits.
        $messages = array_map(fn ($m) => $m['role'] === 'assistant' && mb_strlen($m['content']) > self::CONTEXT_CHARS
            ? ['role' => 'assistant', 'content' => mb_substr($m['content'], 0, self::CONTEXT_CHARS).' …']
            : $m, $this->trim(array_slice($history, -self::CONTEXT_TURNS)));
        $started = microtime(true);
        $context = $this->context($user, $currentPage);
        $reply = null;

        for ($step = 0; $step < self::MAX_STEPS; $step++) {
            if ($step > 0 && microtime(true) - $started > self::TIME_BUDGET) {
                $reply = __('assistant.busy');
                break;
            }

            $response = $this->model->respond(self::instructions(), $context, AssistantTools::definitions(), $messages);

            if ($response['stop_reason'] === 'refusal') {
                $reply = __('assistant.refusal');
                break;
            }

            if ($response['stop_reason'] !== 'tool_use' || $response['tool_uses'] === []) {
                $reply = $this->withoutWrittenToolCalls($response['text'], $tools);
                break;
            }

            // All results of one step go back together, after the model's output unchanged.
            $results = [];
            foreach ($response['tool_uses'] as $use) {
                $results[] = ['id' => $use['id'], 'name' => $use['name'], 'result' => $tools->run($use['name'], $use['input'])];
            }
            $messages[] = ['role' => 'assistant', 'raw' => $response['raw']];
            $messages[] = ['role' => 'tool', 'results' => $results];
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

    /** This investor's facts, sent after the fixed instructions (which stay the same, so they can be cached). */
    private function context(User $user, ?string $currentPage): string
    {
        $plan = $user->investmentPlan;
        $capital = $user->capital;

        return implode("\n", [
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
    }

    /**
     * The fixed instructions. "full" is the complete prompt (resources/prompts/assistant.txt); "compact" keeps
     * the same rules in about a third of the tokens, for services with small per-minute limits (Groq's free tier).
     */
    public static function instructions(): string
    {
        static $texts = [];
        $file = config('services.assistant.prompt') === 'full' ? 'assistant.txt' : 'assistant-compact.txt';

        return $texts[$file] ??= (string) file_get_contents(resource_path('prompts/'.$file));
    }

    /** Keeps the last turns, always starting with a user turn. */
    /**
     * Some models now and then write a tool call into the answer (open_page({"page":"plan"})) instead of
     * making it. The investor must never see that: a written open_page still becomes its link button, and
     * every other written call is removed. Written calls that would change something are not run.
     */
    private function withoutWrittenToolCalls(string $text, AssistantTools $tools): string
    {
        $names = implode('|', array_column(AssistantTools::definitions(), 'name'));

        $text = preg_replace_callback("/`?\\b({$names})\\s*\\((\\{.*?\\})?\\)`?/su", function (array $m) use ($tools) {
            if ($m[1] === 'open_page') {
                $input = json_decode($m[2] ?? '', true);
                if (is_array($input)) {
                    $tools->run('open_page', $input);
                }
            }

            return '';
        }, $text) ?? $text;

        return trim(preg_replace("/\n{3,}/", "\n\n", $text));
    }

    private function trim(array $history): array
    {
        $history = array_slice($history, -self::HISTORY);
        while ($history !== [] && $history[0]['role'] !== 'user') {
            array_shift($history);
        }

        return array_values($history);
    }
}
