<?php

namespace App\Http\Controllers;

use App\Http\Resources\PostResource;
use App\Models\Post;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AdminPostController extends Controller
{
    /**
     * Display a listing of all posts (including drafts).
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Post::query();

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('content', 'like', "%{$search}%");
            });
        }

        if ($status = $request->input('status')) {
            $query->where('status', $status);
        }

        $posts = $query->orderBy('created_at', 'desc')
                       ->paginate((int) $request->input('per_page', 15));

        return PostResource::collection($posts);
    }

    /**
     * Store a newly created post.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'unique:posts,slug'],
            'content' => ['required', 'string'],
            'status' => ['required', Rule::in(Post::STATUSES)],
        ]);

        $sanitizedContent = $this->sanitizeHtml($validated['content']);

        $slug = !empty($validated['slug'])
            ? Str::slug($validated['slug'])
            : Str::slug($validated['title']);

        // Ensure unique slug
        $originalSlug = $slug;
        $counter = 1;
        while (Post::where('slug', $slug)->exists()) {
            $slug = "{$originalSlug}-{$counter}";
            $counter++;
        }

        $publishedAt = ($validated['status'] === Post::STATUS_PUBLISHED) ? now() : null;

        $post = Post::create([
            'title' => $validated['title'],
            'slug' => $slug,
            'content' => $sanitizedContent,
            'status' => $validated['status'],
            'published_at' => $publishedAt,
        ]);

        return response()->json([
            'message' => 'Post created successfully',
            'post' => new PostResource($post),
        ], 201);
    }

    /**
     * Display the specified post.
     */
    public function show(int $id): PostResource
    {
        $post = Post::findOrFail($id);
        return new PostResource($post);
    }

    /**
     * Update the specified post.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $post = Post::findOrFail($id);

        $validated = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', Rule::unique('posts', 'slug')->ignore($post->id)],
            'content' => ['sometimes', 'required', 'string'],
            'status' => ['sometimes', 'required', Rule::in(Post::STATUSES)],
        ]);

        if (isset($validated['content'])) {
            $validated['content'] = $this->sanitizeHtml($validated['content']);
        }

        if (isset($validated['title']) && empty($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['title']);
        }

        // Handle published_at when status transitions to published
        if (isset($validated['status'])) {
            if ($validated['status'] === Post::STATUS_PUBLISHED && !$post->published_at) {
                $validated['published_at'] = now();
            } elseif ($validated['status'] === Post::STATUS_DRAFT) {
                $validated['published_at'] = null;
            }
        }

        $post->update($validated);

        return response()->json([
            'message' => 'Post updated successfully',
            'post' => new PostResource($post),
        ]);
    }

    /**
     * Remove the specified post.
     */
    public function destroy(int $id): JsonResponse
    {
        $post = Post::findOrFail($id);
        $post->delete();

        return response()->json([
            'message' => 'Post deleted successfully',
        ]);
    }

    /**
     * Strip unsafe script tags from rich text HTML content.
     */
    private function sanitizeHtml(string $html): string
    {
        // Strip script and iframe tags
        $sanitized = preg_replace('/<script\b[^>]*>(.*?)<\/script>/is', '', $html);
        $sanitized = preg_replace('/<iframe\b[^>]*>(.*?)<\/iframe>/is', '', $sanitized);
        return $sanitized ?? $html;
    }
}
