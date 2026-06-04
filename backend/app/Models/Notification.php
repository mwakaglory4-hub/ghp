<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Notification extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'title',
        'message',
        'type',
        'color',
        'is_read',
        'sms_sent',
        'sms_status',
    ];

    protected $casts = [
        'is_read'  => 'boolean',
        'sms_sent' => 'boolean',
    ];

    // ── RELATIONSHIPS ──
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
