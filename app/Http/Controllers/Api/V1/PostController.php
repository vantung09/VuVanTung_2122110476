<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\V1\PostResource;
use App\Models\Post;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class PostController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $posts = Post::with('category')
            ->where('active', true)
            ->when(trim((string) $request->query('q', '')), fn ($q, $kw) => $q->whereLike('title', "%{$kw}%"))
            ->orderByDesc('id')
            ->paginate(10)
            ->withQueryString();

        return PostResource::collection($posts);
    }

    public function show(string $slug): JsonResponse
    {
        $post = Post::with('category')->where('active', true)->where('slug', $slug)->first();
        if (! $post) {
            return response()->json(['message' => 'Bài viết không tồn tại hoặc đang ẩn.'], 404);
        }

        $post->increment('views');

        return response()->json(['data' => (new PostResource($post))->withContent()]);
    }
}
