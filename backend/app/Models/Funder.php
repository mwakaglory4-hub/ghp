<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Funder extends Model
{
    use HasFactory;

    // Jina la table kwenye database
    protected $table = 'funders';

    /**
     * Data zinazoruhusiwa kuingizwa kwa mkupuo (Mass Assignment)
     */
    protected $fillable = [
        'name',
        'access_pin',
        'contact_email',
        'contact_phone',
    ];

    /**
     * Kulinda PIN isionekane kirahisi kwenye API (Hidden fields)
     * Hii inazuia PIN isirudi kwenye React frontend isipokuwa tukiitisha makeVisible()
     */
    protected $hidden = [
        'access_pin',
    ];

    /**
     * Kugeuza data kuwa format maalum kiotomatiki (Data Casting)
     */
    protected $casts = [
        'contact_email' => 'string',
        'access_pin'    => 'string',
    ];

    /**
     * Uhusiano: Funder mmoja anaweza kufadhili miradi mingi (One-to-Many)
     */
    public function projects()
    {
        // Tumerudisha HealthProject::class kulingana na muundo wa database yako
        return $this->hasMany(HealthProject::class, 'funder_id');
    }
}
