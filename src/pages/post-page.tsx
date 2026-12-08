import { useEffect, useState } from "react"
import { Link, useParams } from "react-router"

import { PostContent } from "@/components/app/post-content"
import { buttonVariants } from "@/components/ui/button"
import { useAuth } from "@/hooks/use-auth"
import { formatDate, readingTime } from "@/lib/post-utils"
import { backend, errorMessage, type Post } from "@/services"

export default function PostPage() {
  const { slug = "" } = useParams()
  const { user } = useAuth()
  const [result, setResult] = useState<{
    slug: string
    post: Post | null
    error: string
  } | null>(null)

  useEffect(() => {
    let cancelled = false
    backend.posts
      .getBySlug(slug)
      .then((post) => !cancelled && setResult({ slug, post, error: "" }))
      .catch(
        (e) =>
          !cancelled && setResult({ slug, post: null, error: errorMessage(e) })
      )
    return () => {
      cancelled = true
    }
  }, [slug])

  // undefined while the requested slug hasn't finished loading
  const post = result?.slug === slug ? result.post : undefined
  const error = result?.slug === slug ? result.error : ""

  useEffect(() => {
    if (post) document.title = `${post.title} · Blog CMS`
    return () => {
      document.title = "Blog CMS"
    }
  }, [post])

  if (post === undefined)
    return (
      <p className="p-10 text-center text-sm text-muted-foreground">Loading…</p>
    )

  if (post === null)
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="text-2xl font-bold">Post not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {error || "It may have been removed or is still a draft."}
        </p>
        <Link to="/" className={buttonVariants({ className: "mt-6" })}>
          Back home
        </Link>
      </div>
    )

  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      {post.status === "draft" && (
        <p className="mb-4 bg-muted px-3 py-2 text-xs">
          Draft — only you can see this.
        </p>
      )}
      <h1 className="text-4xl leading-tight font-bold tracking-tight">
        {post.title}
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">
        {post.authorName} · {formatDate(post.createdAt)} ·{" "}
        {readingTime(post.content)} min read
      </p>
      {post.coverImage && (
        <img
          src={post.coverImage}
          alt=""
          className="mt-8 w-full object-cover"
        />
      )}
      <div className="mt-8">
        <PostContent content={post.content} />
      </div>
      <div className="mt-12 flex gap-2 border-t pt-6">
        <Link to="/" className={buttonVariants({ variant: "outline" })}>
          ← All posts
        </Link>
        {user?.id === post.authorId && (
          <Link
            to={`/dashboard/edit/${post.id}`}
            className={buttonVariants({ variant: "secondary" })}
          >
            Edit
          </Link>
        )}
      </div>
    </article>
  )
}
