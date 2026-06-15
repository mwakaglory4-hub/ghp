<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Feedback extends Model
{
    protected $table = 'feedback'; // Kulazimisha jina la table jinsi lilivyo kwenye SQL yako

    // ✨ IMEREKEBISHWA: Majina yote sasa yanaendana na safu (columns) zilizopo kwenye MySQL yako
    protected $fillable = [
        'project_id',
        'citizen_name',
        'comment',        // Ilikuwa feedback_text kimakosa
        'category',       // Hii ilikuwa imesahaulika kabisa!
        'rating',
        'status',
        'admin_response', // Lazima iwepo ili uweze ku-update Admin akijibu
        'responded_by',   // Lazima iwepo
        'responded_at',   // Lazima iwepo
    ];

    // Uhusiano: Maoni yanahusiana na mradi mmoja maalum
    public function project()
    {
        // 💡 Kumbuka: Kama Model yako ya mradi inaitwa 'Project', badilisha HealthProject::class kuwa Project::class
        return $this->belongsTo(HealthProject::class, 'project_id');
    }
}
