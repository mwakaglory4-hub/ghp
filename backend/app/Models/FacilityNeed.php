<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FacilityNeed extends Model
{
    protected $table = 'facility_needs';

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
    ];

    public function facility()
    {
        return $this->belongsTo(Facility::class, 'facility_id');
    }

    public function sender()
    {
        return $this->belongsTo(User::class, 'submitted_by');
    }
}
