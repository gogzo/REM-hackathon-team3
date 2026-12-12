<?php

namespace App\Notifications;

use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;

/** The standard reset e-mail, sent from the queue so a slow mail server never delays the request. */
class QueuedResetPassword extends ResetPassword implements ShouldQueue
{
    use Queueable;
}
