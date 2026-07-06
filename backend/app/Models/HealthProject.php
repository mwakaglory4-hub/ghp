<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class HealthProject extends Model
{
    use HasFactory;

    protected $table = 'health_projects';

    protected $fillable = [
        'project_name',
        'project_type',
        'facility_id',
        'ward',
        'description',
        'funding_source',
        'funding_source_id',
        'start_date',
        'end_date',
        'budget',
        'progress',
        'status',
        'coordinator_id',
        'created_by',
        'funder_id',
        'spent_amount',
    ];

    protected $casts = [
        'start_date' => 'date',
        'end_date'   => 'date',
        'budget'     => 'decimal:2',
        'progress'   => 'integer',
    ];

    // ── ACCESSORS ZA KUSAFISHA TAREHE MBRASTAA ──
    public function getStartDateAttribute($value)
    {
        if (!$value || str_starts_with($value, '0000')) {
            return null;
        }
        return $value;
    }

    public function getEndDateAttribute($value)
    {
        if (!$value || str_starts_with($value, '0000')) {
            return null;
        }
        return $value;
    }

    // ── RELATIONSHIPS ──

    // Project belongs to a facility
    public function facility()
    {
        return $this->belongsTo(Facility::class);
    }

    // Project belongs to a coordinator
    public function coordinator()
    {
        return $this->belongsTo(User::class, 'coordinator_id');
    }

    // Project created by admin
    public function createdBy()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    // Project has many progress updates
    public function updates()
    {
        return $this->hasMany(ProjectUpdate::class, 'project_id');
    }

    // Project has one budget
    public function budget()
    {
        return $this->hasOne(Budget::class, 'project_id');
    }

    // Project has many feedback
    public function feedback()
    {
        return $this->hasMany(Feedback::class, 'project_id');
    }

    // Project belongs to a funder
    public function funder()
    {
        return $this->belongsTo(Funder::class, 'funder_id');
    }


    // ── HELPERS ──

    // Get spent amount from budget relationship
    public function getSpentAmountAttribute()
    {
        if ($this->budget) {
            return $this->budget->spent_amount ?? 0;
        }
        return 0;
    }

    // Auto check if project is overdue
    public function checkOverdue(): void
    {
        if (
            $this->status === 'ongoing' &&
            $this->end_date < now() &&
            $this->progress < 100
        ) {
            $this->update(['status' => 'overdue']);
        }
    }

    // Get remaining budget
    public function getRemainingBudgetAttribute(): float
    {
        $budget = $this->budget;
        if (!$budget) return 0;
        return $budget->allocated_amount - $budget->spent_amount;
    }
}
