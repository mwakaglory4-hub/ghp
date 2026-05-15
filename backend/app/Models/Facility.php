<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Facility extends Model
{
    protected $fillable = ['facility_name', 'facility_type', 'ward', 'phone'];

    public function projects() {
        return $this->hasMany(HealthProject::class);
    }
}
