<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Notification extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'message', 
        'target_user_id', 
        'is_broadcast', 
        'user_type', 
        'is_read',
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'target_user_id');
    }
}
