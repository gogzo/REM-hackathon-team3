<?php

namespace App\Services\Assistant;

use RuntimeException;

/** The language model could not be reached (key, network, quota, overload) or rejected the request. */
class ModelUnavailable extends RuntimeException {}
