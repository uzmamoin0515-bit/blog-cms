import { useEffect, useState } from "react"

import { PostCard } from "@/components/app/post-card"
import { backend, errorMessage, type Post } from "@/services"

export default function Home() {
  const [posts, setPosts] = useState<Post[] | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    backend.posts
      .listPublished()
      .then(setPosts)
      .catch((e) => setError(errorMessage(e)))
  }, [])

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <section className="mb-12 max-w-2xl">
        <h1 className="text-4xl font-bold tracking-tight">Latest posts</h1>
        <p className="mt-3 text-muted-foreground">
          Stories, tutorials and updates from the TSIG community.
        </p>
      </section>

      {error && <p className="text-sm text-destructive">{error}</p>}
      {!posts && !error && (
        <p className="text-sm text-muted-foreground">Loading posts…</p>
      )}
      {posts?.length === 0 && (
        <p className="text-sm text-muted-foreground">
          No posts yet. Sign in and publish the first one!
        </p>
      )}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts?.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  )
}
