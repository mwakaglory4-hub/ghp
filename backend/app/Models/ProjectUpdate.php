<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProjectUpdate extends Model
{
    use HasFactory;

    protected $table = 'project_updates';

    protected $fillable = [
        'project_id',
        'progress_percentage',
        'update_description',
        'challenges',
        'photo',
        'budget_used',
        'updated_by',
        'update_date',
    ];

    protected $casts = [
        'update_date'        => 'date',
        'budget_used'        => 'decimal:2',
        'progress_percentage' => 'integer',
    ];

    // ── RELATIONSHIPS ──

    // Update belongs to a project
    public function project()
    {
        return $this->belongsTo(HealthProject::class, 'project_id');
    }

    // Update submitted by a user (Coordinator)
    public function updatedBy()
    {
        return $this->belongsTo(User::class, 'updated_by');
    }
}
