<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class UrlRedirect extends Model
{
    use HasFactory;

    protected $fillable = [
        'source_path',
        'target_path',
        'status_code',
        'is_active',
        'hits_count',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'hits_count' => 'integer',
        'status_code' => 'integer',
    ];
}
