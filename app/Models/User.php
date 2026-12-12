<?php

namespace App\Models;

use App\Enums\Role;
use App\Notifications\QueuedResetPassword;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /**
     * `role`, `is_active`, `public_alias` and `capital` are never mass assignable: they are set explicitly by
     * trusted code. The capital is set by REM administrators only, never by the investor.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'locale',
        'is_public',
    ];

    /** @var list<string> */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'role' => Role::class,
            'is_public' => 'boolean',
            'is_active' => 'boolean',
            'capital' => 'integer',
        ];
    }

    protected static function booted(): void
    {
        // The anonymous alias is generated once and then never changes.
        static::creating(function (User $user) {
            $user->public_alias ??= static::newAlias();
        });
    }

    public static function newAlias(): string
    {
        do {
            $alias = 'Анонимен инвеститор #'.random_int(1000, 9999);
        } while (static::where('public_alias', $alias)->exists());

        return $alias;
    }

    public function sendPasswordResetNotification($token): void
    {
        $this->notify(new QueuedResetPassword($token));
    }

    public function isAdmin(): bool
    {
        return $this->role === Role::Admin;
    }

    public function isInvestor(): bool
    {
        return $this->role === Role::Investor;
    }

    /** The alias number, e.g. "1042", so the alias can be shown in either language. */
    public function aliasCode(): string
    {
        return str($this->public_alias)->afterLast('#')->toString();
    }

    public function investmentPlan(): HasOne
    {
        return $this->hasOne(InvestmentPlan::class);
    }

    public function scopeInvestors(Builder $query): void
    {
        $query->where('role', Role::Investor);
    }
}
