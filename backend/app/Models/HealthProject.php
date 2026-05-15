<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HealthProject extends Model
{
    protected $fillable = [
        'project_name',
        'project_type',
        'facility_id',
        'ward',
        'description',
        'funding_source',
        'start_date',
        'end_date',
        'budget',
        'progress',
        'status',
        'coordinator_id',
        'created_by'
    ];

    public function facility()
    {
        return $this->belongsTo(Facility::class);
    }

    public function updates()
    {
        return $this->hasMany(ProjectUpdate::class, 'project_id');
    }
}
