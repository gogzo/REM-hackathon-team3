<?php

namespace App\Http\Resources\Admin;

use App\Models\Category;
use App\Models\InvestmentPlan;
use App\Models\Project;
use App\Models\ProjectUpdate;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * One audit row, ready to read: the subject as a name with a link (or the name it had, if it was deleted).
 * Expects user and auditable loaded (plans with their user).
 *
 * @mixin \App\Models\AuditLog
 */
class AuditLogResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'user' => $this->user ? ['id' => $this->user->id, 'name' => $this->user->name, 'email' => $this->user->email] : null,
            'action' => $this->action,
            'subject' => $this->subject(),
            'changes' => $this->changes,
            'ip' => $this->ip,
            'created_at' => $this->created_at->toIso8601String(),
        ];
    }

    /** @return array{type:string, label:?string, url:?string, deleted:bool}|null */
    private function subject(): ?array
    {
        if (! $this->auditable_type) {
            return null;
        }

        $model = $this->auditable;
        $changes = (array) $this->changes;
        $mk = app()->getLocale() !== 'en';

        [$label, $url] = match (true) {
            $model instanceof InvestmentPlan => [$model->user?->name, "/admin/plans/{$model->id}"],
            $model instanceof User => [$model->name, $model->isInvestor() ? "/admin/investors/{$model->id}/edit" : null],
            $model instanceof Project => [$model->name, "/admin/projects/{$model->id}/edit"],
            $model instanceof Category => [$mk ? $model->name_mk : $model->name_en, "/admin/categories/{$model->id}/edit"],
            $model instanceof ProjectUpdate => [$mk ? $model->title_mk : $model->title_en, "/admin/projects/{$model->project_id}/edit"],
            // Deleted since: use the name it was logged with.
            default => [$changes['name'] ?? $changes[$mk ? 'name_mk' : 'name_en'] ?? $changes[$mk ? 'title_mk' : 'title_en'] ?? null, null],
        };

        return ['type' => $this->auditable_type, 'label' => $label, 'url' => $url, 'deleted' => $model === null];
    }
}
