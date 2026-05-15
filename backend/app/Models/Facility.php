<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Facility extends Model
{
    protected $fillable = [
        'facility_name',
        'facility_type',
        'ward',
        'capacity_beds',
        'status',
    ];

    public function projects()
    {
        return $this->hasMany(HealthProject::class, 'facility_id');
    }

    public function users()
    {
        return $this->hasMany(User::class, 'facility_id');
    }
}
