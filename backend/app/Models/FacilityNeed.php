<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FacilityNeed extends Model
{
    use HasFactory;

    protected $fillable = [
        'facility_id',
        'submitted_by',
        'need_title',
        'need_type',
        'description',
        'quantity',
        'priority',
        'status',
        'admin_response',
        'responded_by',
        'linked_project',
    ];

    // ── RELATIONSHIPS ──

    public function facility()
    {
        return $this->belongsTo(Facility::class, 'facility_id');
    }

    public function submittedBy()
    {
        return $this->belongsTo(User::class, 'submitted_by');
    }

    public function respondedBy()
    {
        return $this->belongsTo(User::class, 'responded_by');
    }

    public function linkedProject()
    {
        return $this->belongsTo(HealthProject::class, 'linked_project');
    }
}
