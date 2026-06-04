<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Facility extends Model
{
    use HasFactory;

    protected $fillable = [
        'facility_name',
        'facility_type',
        'ward',
        'phone',
    ];

    // ── RELATIONSHIPS ──

    // Facility has many users (Medical Officers)
    public function users()
    {
        return $this->hasMany(User::class);
    }

    // Facility has many health projects
    public function healthProjects()
    {
        return $this->hasMany(HealthProject::class);
    }

    // Facility has many facility needs
    public function facilityNeeds()
    {
        return $this->hasMany(FacilityNeed::class);
    }
}
