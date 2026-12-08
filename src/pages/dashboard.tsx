import { useEffect, useState } from "react"
import { Link } from "react-router"

import { Button, buttonVariants } from "@/components/ui/button"
import { useAuth } from "@/hooks/use-auth"
import { formatDate } from "@/lib/post-utils"
import { backend, errorMessage, type Post } from "@/services"

export default function Dashboard() {
  const { user } = useAuth()
  const [posts, setPosts] = useState<Post[] | null>(null)
  const [error, setError] = useState("")

  const [version, setVersion] = useState(0)
  const reload = () => setVersion((v) => v + 1)

  useEffect(() => {
    if (!user) return
    let cancelled = false
    backend.posts
      .listMine(user)
      .then((p) => !cancelled && setPosts(p))
      .catch((e) => !cancelled && setError(errorMessage(e)))
    return () => {
      cancelled = true
    }
  }, [user, version])

  async function toggleStatus(post: Post) {
    if (!user) return
    try {
      await backend.posts.update(user, post.id, {
        status: post.status === "published" ? "draft" : "published",
      })
      reload()
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  async function remove(post: Post) {
    if (!window.confirm(`Delete "${post.title}"? This can't be undone.`)) return
    try {
      await backend.posts.remove(post.id)
      reload()
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Your posts</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Signed in as {user?.name}
          </p>
        </div>
        <Link to="/dashboard/new" className={buttonVariants()}>
          New post
        </Link>
      </div>

      {error && <p className="mb-4 text-sm text-destructive">{error}</p>}
      {!posts && !error && (
        <p className="text-sm text-muted-foreground">Loading…</p>
      )}
      {posts?.length === 0 && (
        <div className="border border-dashed p-10 text-center">
          <p className="text-sm text-muted-foreground">
            You haven&apos;t written anything yet.
          </p>
          <Link
            to="/dashboard/new"
            className={buttonVariants({
              variant: "outline",
              className: "mt-4",
            })}
          >
            Write your first post
          </Link>
        </div>
      )}

      <ul className="divide-y border">
        {posts?.map((post) => (
          <li
            key={post.id}
            className="flex flex-wrap items-center justify-between gap-3 p-4"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="truncate font-medium">
                  {post.title || "Untitled"}
                </span>
                <span
                  className={
                    "shrink-0 px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase " +
                    (post.status === "published"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground")
                  }
                >
                  {post.status}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Updated {formatDate(post.updatedAt)}
              </p>
            </div>
            <div className="flex flex-wrap gap-1">
              <Link
                to={`/posts/${post.slug}`}
                className={buttonVariants({ variant: "ghost", size: "xs" })}
              >
                View
              </Link>
              <Link
                to={`/dashboard/edit/${post.id}`}
                className={buttonVariants({ variant: "outline", size: "xs" })}
              >
                Edit
              </Link>
              <Button
                variant="secondary"
                size="xs"
                onClick={() => toggleStatus(post)}
              >
                {post.status === "published" ? "Unpublish" : "Publish"}
              </Button>
              <Button
                variant="destructive"
                size="xs"
                onClick={() => remove(post)}
              >
                Delete
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
