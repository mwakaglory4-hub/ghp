<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens; // Hii ni muhimu kwa ajili ya React Login
use Illuminate\Database\Eloquent\Factories\HasFactory;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'facility_id',
        'phone',
        'is_admin',
        'status'
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    // Uhusiano: User mmoja anaweza kuwa na kituo kimoja
    public function facility()
    {
        return $this->belongsTo(Facility::class);
    }
}
