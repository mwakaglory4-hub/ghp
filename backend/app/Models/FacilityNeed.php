<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FacilityNeed extends Model
{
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
        'linked_project'
    ];

    public function facility()
    {
        return $this->belongsTo(Facility::class);
    }
}
