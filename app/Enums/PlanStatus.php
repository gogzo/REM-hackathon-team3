<?php

namespace App\Enums;

enum PlanStatus: string
{
    case Draft = 'draft';
    case Submitted = 'submitted';
    case Reviewed = 'reviewed';
}
