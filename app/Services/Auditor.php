<?php

namespace App\Services;

use App\Models\AuditLog;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

/**
 * Writes the audit trail. Called explicitly from controllers (not model observers), so seeding and
 * tests that build fixtures do not fill the log.
 */
class Auditor
{
    /** Fields that must never be written to the log. */
    private const REDACTED = ['password', 'remember_token'];

    public function __construct(private Request $request) {}

    public function log(string $action, ?Model $subject = null, array $changes = []): AuditLog
    {
        return AuditLog::create([
            'user_id' => $this->request->user()?->id,
            'action' => $action,
            'auditable_type' => $subject?->getMorphClass(),
            'auditable_id' => $subject?->getKey(),
            'changes' => $this->redact($changes) ?: null,
            'ip' => $this->request->ip(),
        ]);
    }

    /**
     * Old and new raw values of the model's unsaved changes. Call it BEFORE save(): saving resets the originals.
     */
    public function diff(Model $model): array
    {
        $changes = [];
        foreach ($model->getDirty() as $key => $new) {
            if (in_array($key, ['created_at', 'updated_at'], true)) {
                continue;
            }
            $changes[$key] = ['old' => $model->getRawOriginal($key), 'new' => $new];
        }

        return $changes;
    }

    private function redact(array $changes): array
    {
        foreach (self::REDACTED as $key) {
            if (array_key_exists($key, $changes)) {
                $changes[$key] = '[redacted]';
            }
        }

        return $changes;
    }
}
