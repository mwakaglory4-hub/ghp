<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Feedback extends Model
{
    protected $fillable = [
        'project_id',
        'citizen_name',
        'comment',
        'category',
        'rating',
        'status',
        'admin_response',
        'responded_by',
        'responded_at'
    ];
}
