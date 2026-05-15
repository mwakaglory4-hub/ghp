<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Feedback extends Model
{
    protected $table = 'feedback'; // Kulazimisha jina la table jinsi lilivyo kwenye SQL yako

    protected $fillable = [
        'project_id',
        'citizen_name',
        'citizen_contact',
        'feedback_text',
        'rating',
        'status',
    ];

    // Uhusiano: Maoni yanahusiana na mradi mmoja maalum
    public function project()
    {
        return $this->belongsTo(HealthProject::class, 'project_id');
    }
}
