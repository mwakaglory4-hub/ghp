<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Budget extends Model
{
    use HasFactory;

    protected $table = 'budgets';

    protected $fillable = [
        'project_id',
        'allocated_amount',
        'spent_amount',
    ];

    protected $casts = [
        'allocated_amount' => 'decimal:2',
        'spent_amount'     => 'decimal:2',
    ];

    // ── RELATIONSHIPS ──

    // Budget belongs to a project (1:1)
    public function project()
    {
        return $this->belongsTo(HealthProject::class, 'project_id');
    }

    // ── HELPERS ──

    // Get remaining balance
    public function getRemainingAttribute(): float
    {
        return $this->allocated_amount - $this->spent_amount;
    }

    // Get usage percentage
    public function getUsagePercentageAttribute(): int
    {
        if ($this->allocated_amount <= 0) return 0;
        return (int) round(($this->spent_amount / $this->allocated_amount) * 100);
    }

    // Check if over budget
    public function isOverBudget(): bool
    {
        return $this->spent_amount > $this->allocated_amount;
    }

    // Check if budget usage is high (above 80%)
    public function isHighUsage(): bool
    {
        return $this->usage_percentage >= 80;
    }
}
