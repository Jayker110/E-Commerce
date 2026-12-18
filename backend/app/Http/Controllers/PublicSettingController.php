<?php

namespace App\Http\Controllers;

use App\Models\SiteSetting;
use Illuminate\Http\JsonResponse;

class PublicSettingController extends Controller
{
    /**
     * Get all site settings as a flat JSON dictionary.
     */
    public function index(): JsonResponse
    {
        $settings = SiteSetting::allFlat();

        // Ensure defaults if table is empty
        $defaults = [
            'site_name' => 'NovaStore Premium Electronics',
            'hero_logo' => '',
            'hero_banner_image' => '',
            'hero_headline' => 'Next-Gen Gear for Modern Creators & Pioneers',
        ];

        return response()->json(array_merge($defaults, $settings));
    }
}
