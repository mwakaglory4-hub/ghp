<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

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
        'status',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
        'is_admin' => 'boolean',
    ];

    // ── RELATIONSHIPS ──

    // User belongs to a facility (Medical Officer)
    public function facility()
    {
        return $this->belongsTo(Facility::class);
    }

    // Projects created by this user
    public function createdProjects()
    {
        return $this->hasMany(HealthProject::class, 'created_by');
    }

    // Projects assigned to this user as coordinator
    public function assignedProjects()
    {
        return $this->hasMany(HealthProject::class, 'coordinator_id');
    }

    // Progress updates submitted by this user
    public function projectUpdates()
    {
        return $this->hasMany(ProjectUpdate::class, 'updated_by');
    }

    // Facility needs submitted by this user
    public function facilityNeeds()
    {
        return $this->hasMany(FacilityNeed::class, 'submitted_by');
    }

    // Notifications for this user
    public function notifications()
    {
        return $this->hasMany(Notification::class);
    }

    // ── HELPERS ──

    public function isAdmin(): bool
    {
        return $this->is_admin === true;
    }

    public function isCoordinator(): bool
    {
        return $this->role === 'coordinator';
    }

    public function isMedicalOfficer(): bool
    {
        return $this->role === 'medical_officer';
    }

    public function isActive(): bool
    {
        return $this->status === 'active';
    }
}
