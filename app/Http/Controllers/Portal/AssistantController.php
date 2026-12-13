<?php

namespace App\Http\Controllers\Portal;

use App\Http\Controllers\Controller;
use App\Http\Requests\Portal\AssistantMessageRequest;
use App\Services\Assistant\Assistant;
use App\Services\Assistant\ModelBusy;
use App\Services\Assistant\ModelUnavailable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

/** REM Помошник, the chat panel of the investor portal. JSON only; the page itself never reloads. */
class AssistantController extends Controller
{
    /** The conversation so far (it lives in the investor's session). */
    public function index(Request $request, Assistant $assistant): JsonResponse
    {
        return response()->json(['messages' => $assistant->history($request->session())], options: JSON_UNESCAPED_UNICODE);
    }

    public function store(AssistantMessageRequest $request, Assistant $assistant): JsonResponse
    {
        // A turn can wait for a service's rate limit (the Assistant stops itself after 45 s); never let PHP's
        // own limit end the request halfway.
        set_time_limit(120);

        try {
            $answer = $assistant->reply(
                $request->user(),
                $request->session(),
                trim($request->validated('message')),
                $request->validated('current_page'),
            );
        } catch (ModelBusy $e) {
            Log::info('assistant.busy', ['user_id' => $request->user()->id, 'message' => $e->getMessage()]);

            return response()->json(['message' => __('assistant.busy')], 503, options: JSON_UNESCAPED_UNICODE);
        } catch (ModelUnavailable $e) {
            // The model could not be reached (key, network, overload). The investor sees a calm message;
            // the details stay in the log, never in the response.
            Log::warning('assistant.unavailable', ['user_id' => $request->user()->id, 'message' => $e->getMessage()]);

            return response()->json(['message' => __('assistant.unavailable')], 503, options: JSON_UNESCAPED_UNICODE);
        }

        return response()->json($answer, options: JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }

    /** "New conversation": forgets what was said so far. */
    public function destroy(Request $request, Assistant $assistant): JsonResponse
    {
        $assistant->forget($request->session());

        return response()->json(['ok' => true]);
    }
}
