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
        'reference_id',
        'reference_type',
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

    // ── CREATE NOTIFICATION ──
    public static function send(
        int $userId,
        string $title,
        string $message,
        string $type,
        string $color = 'blue',
        ?int $referenceId = null,
        ?string $referenceType = null
    ): self {
        return self::create([
            'user_id'        => $userId,
            'title'          => $title,
            'message'        => $message,
            'type'           => $type,
            'color'          => $color,
            'is_read'        => false,
            'reference_id'   => $referenceId,
            'reference_type' => $referenceType,
        ]);
    }
}
