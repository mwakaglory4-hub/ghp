<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Notification extends Model
{
    protected $fillable = [
        'user_id',
        'title',
        'message',
        'type',
        'color',
        'is_read',
        'sms_sent',
        'sms_status',
        'reference_id',
        'reference_type'
    ];
}
