<?php

namespace App\Http\Controllers;

use App\Models\SiteSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class AdminSiteSettingController extends Controller
{
    /**
     * Upsert site settings key/value pairs.
     */
    public function update(Request $request): JsonResponse
    {
        $data = $request->validate([
            'settings' => ['required', 'array'],
            'settings.*' => ['nullable', 'string'],
        ]);

        $updated = [];
        foreach ($data['settings'] as $key => $value) {
            $setting = SiteSetting::set($key, $value);
            $updated[$key] = $setting->value;
        }

        return response()->json([
            'message' => 'Settings updated successfully',
            'settings' => array_merge(SiteSetting::allFlat(), $updated),
        ]);
    }

    /**
     * Upload an image setting (logo, hero banner, etc.) and save public URL.
     */
    public function uploadImage(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'key' => ['required', 'string', 'max:100'],
            'file' => ['required', 'image', 'mimes:jpeg,png,jpg,webp,svg', 'max:5120'], // 5MB max
        ]);

        $file = $request->file('file');
        $extension = $file->getClientOriginalExtension();
        $filename = Str::uuid() . '.' . $extension;
        $key = Str::slug($validated['key']);

        $path = $file->storeAs("settings/{$key}", $filename, 'public');
        $url = asset("storage/{$path}");

        // Upsert setting in database
        $setting = SiteSetting::set($validated['key'], $url);

        return response()->json([
            'message' => 'Image uploaded successfully',
            'key' => $setting->key,
            'url' => $setting->value,
            'setting' => $setting,
        ]);
    }
}
