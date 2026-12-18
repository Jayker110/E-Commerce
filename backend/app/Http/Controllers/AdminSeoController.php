<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\SeoMetadata;
use App\Models\UrlRedirect;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AdminSeoController extends Controller
{
    /**
     * Get all SEO metadata definitions.
     */
    public function index(): JsonResponse
    {
        $meta = SeoMetadata::orderBy('route_or_slug', 'asc')->get();
        return response()->json($meta);
    }

    /**
     * Store or update SEO metadata.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'route_or_slug' => ['required', 'string', 'max:255'],
            'meta_title' => ['required', 'string', 'max:255'],
            'meta_description' => ['nullable', 'string', 'max:500'],
            'meta_keywords' => ['nullable', 'string', 'max:255'],
            'og_image' => ['nullable', 'string'],
            'canonical_url' => ['nullable', 'string'],
        ]);

        $seo = SeoMetadata::updateOrCreate(
            ['route_or_slug' => $validated['route_or_slug']],
            $validated
        );

        AuditLog::log(
            'SEO & Meta Data',
            'SEO Updated',
            "Updated SEO tags for route: {$seo->route_or_slug}."
        );

        return response()->json([
            'message' => 'SEO metadata saved successfully.',
            'seo' => $seo,
        ]);
    }

    /**
     * Delete SEO metadata.
     */
    public function destroy(int $id): JsonResponse
    {
        $seo = SeoMetadata::findOrFail($id);
        $seo->delete();

        return response()->json([
            'message' => 'SEO metadata deleted successfully.',
        ]);
    }

    /**
     * Get all URL 301/302 redirects.
     */
    public function getRedirects(): JsonResponse
    {
        $redirects = UrlRedirect::orderBy('created_at', 'desc')->get();
        return response()->json($redirects);
    }

    /**
     * Store a new URL redirect.
     */
    public function storeRedirect(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'source_path' => ['required', 'string', 'max:255', 'unique:url_redirects,source_path'],
            'target_path' => ['required', 'string', 'max:255'],
            'status_code' => ['required', 'in:301,302'],
            'is_active' => ['boolean'],
        ]);

        $redirect = UrlRedirect::create($validated);

        AuditLog::log(
            'SEO & Meta Data',
            'Redirect Created',
            "Created {$redirect->status_code} redirect: {$redirect->source_path} -> {$redirect->target_path}."
        );

        return response()->json([
            'message' => 'URL redirect created successfully.',
            'redirect' => $redirect,
        ], 201);
    }

    /**
     * Update an existing URL redirect.
     */
    public function updateRedirect(Request $request, int $id): JsonResponse
    {
        $redirect = UrlRedirect::findOrFail($id);

        $validated = $request->validate([
            'source_path' => ['sometimes', 'required', 'string', 'max:255', Rule::unique('url_redirects', 'source_path')->ignore($redirect->id)],
            'target_path' => ['sometimes', 'required', 'string', 'max:255'],
            'status_code' => ['sometimes', 'required', 'in:301,302'],
            'is_active' => ['boolean'],
        ]);

        $redirect->update($validated);

        return response()->json([
            'message' => 'URL redirect updated successfully.',
            'redirect' => $redirect,
        ]);
    }

    /**
     * Delete a URL redirect.
     */
    public function destroyRedirect(int $id): JsonResponse
    {
        $redirect = UrlRedirect::findOrFail($id);
        $redirect->delete();

        return response()->json([
            'message' => 'URL redirect removed.',
        ]);
    }
}
