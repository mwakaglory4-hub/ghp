<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProjectUpdate extends Model
{
    protected $fillable = [
        'project_id',
        'progress_percentage',
        'update_description',
        'challenges',
        'photo',
        'budget_used',
        'updated_by',
        'update_date'
    ];

    public function project()
    {
        return $this->belongsTo(HealthProject::class);
    }
}
