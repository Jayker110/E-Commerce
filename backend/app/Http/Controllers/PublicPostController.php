<?php

namespace App\Http\Controllers;

use App\Http\Resources\PostResource;
use App\Models\Post;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class PublicPostController extends Controller
{
    /**
     * Get published posts, newest first, paginated or limited for widgets.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Post::published()->orderBy('published_at', 'desc');

        if ($limit = $request->input('limit')) {
            $posts = $query->take((int) $limit)->get();
            return PostResource::collection($posts);
        }

        $posts = $query->paginate((int) $request->input('per_page', 9));

        return PostResource::collection($posts);
    }

    /**
     * Get a single published post by slug.
     */
    public function show(string $slug): PostResource
    {
        $post = Post::published()->where('slug', $slug)->firstOrFail();

        return new PostResource($post);
    }
}
