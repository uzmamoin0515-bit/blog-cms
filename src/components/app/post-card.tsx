import { Link } from "react-router"

import { Card, CardContent } from "@/components/ui/card"
import { formatDate, readingTime } from "@/lib/post-utils"
import type { Post } from "@/services/types"

export function PostCard({ post }: { post: Post }) {
  return (
    <Link to={`/posts/${post.slug}`} className="group block h-full">
      <Card className="h-full transition-shadow group-hover:shadow-md">
        {post.coverImage && (
          <img
            src={post.coverImage}
            alt=""
            loading="lazy"
            className="aspect-video w-full object-cover"
          />
        )}
        <CardContent className="flex flex-1 flex-col gap-2">
          <h2 className="text-lg leading-snug font-semibold group-hover:underline">
            {post.title}
          </h2>
          {post.excerpt && (
            <p className="line-clamp-3 text-muted-foreground">{post.excerpt}</p>
          )}
          <p className="mt-auto pt-2 text-xs text-muted-foreground">
            {post.authorName} · {formatDate(post.createdAt)} ·{" "}
            {readingTime(post.content)} min read
          </p>
        </CardContent>
      </Card>
    </Link>
  )
}
