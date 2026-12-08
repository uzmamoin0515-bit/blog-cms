import { useEffect, useRef, useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import type { JSONContent } from "@tiptap/react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Input, Label, Textarea } from "@/components/ui/input"
import { SimpleEditor } from "@/components/tiptap-templates/simple/simple-editor"
import { useAuth } from "@/hooks/use-auth"
import { EMPTY_DOC, isContentEmpty, parseContent } from "@/lib/post-utils"
import { backend, errorMessage, type Post, type PostStatus } from "@/services"

function PostEditor() {
  const { id } = useParams()
  const isNew = !id
  const { user } = useAuth()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(!isNew)
  const [post, setPost] = useState<Post | null>(null)
  const [title, setTitle] = useState("")
  const [excerpt, setExcerpt] = useState("")
  const [coverImage, setCoverImage] = useState("")
  const [initialDoc, setInitialDoc] = useState<JSONContent>(EMPTY_DOC)
  const contentRef = useRef<string>(JSON.stringify(EMPTY_DOC))

  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    if (!id) return
    backend.posts
      .getById(id)
      .then((p) => {
        if (!p) return setError("Post not found.")
        setPost(p)
        setTitle(p.title)
        setExcerpt(p.excerpt)
        setCoverImage(p.coverImage)
        contentRef.current = p.content
        setInitialDoc(parseContent(p.content))
      })
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoading(false))
  }, [id])

  async function save(status: PostStatus) {
    if (!user) return
    setError("")
    setMessage("")
    if (!title.trim()) return setError("Please add a title.")
    if (status === "published" && isContentEmpty(contentRef.current))
      return setError("Write something before publishing.")

    setSaving(true)
    try {
      const input = {
        title: title.trim(),
        excerpt: excerpt.trim(),
        coverImage,
        content: contentRef.current,
        status,
      }
      if (post) {
        setPost(await backend.posts.update(user, post.id, input))
        setMessage(status === "published" ? "Published." : "Saved as draft.")
      } else {
        const created = await backend.posts.create(user, input)
        navigate(`/dashboard/edit/${created.id}`, { replace: true })
      }
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setSaving(false)
    }
  }

  async function onCoverSelected(file: File | undefined) {
    if (!file) return
    if (!file.type.startsWith("image/"))
      return setError("Please choose an image file.")
    if (file.size > 5 * 1024 * 1024) return setError("Image must be under 5MB.")
    setError("")
    setUploading(true)
    try {
      setCoverImage(await backend.files.upload(file))
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setUploading(false)
    }
  }

  if (loading)
    return (
      <p className="p-10 text-center text-sm text-muted-foreground">Loading…</p>
    )

  if (!isNew && !post)
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <p className="text-sm text-destructive">{error || "Post not found."}</p>
        <Link to="/dashboard" className={buttonVariants({ className: "mt-6" })}>
          Back to dashboard
        </Link>
      </div>
    )

  const published = post?.status === "published"

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/dashboard"
          className="text-sm text-muted-foreground hover:underline"
        >
          ← Dashboard
        </Link>
        <div className="flex gap-2">
          {post && (
            <Link
              to={`/posts/${post.slug}`}
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              View
            </Link>
          )}
          {!published && (
            <Button
              variant="outline"
              size="sm"
              disabled={saving || uploading}
              onClick={() => save("draft")}
            >
              Save draft
            </Button>
          )}
          <Button
            size="sm"
            disabled={saving || uploading}
            onClick={() => save("published")}
          >
            {published ? "Update" : "Publish"}
          </Button>
        </div>
      </div>

      {error && (
        <p role="alert" className="mb-4 text-sm text-destructive">
          {error}
        </p>
      )}
      {message && (
        <p className="mb-4 text-sm text-muted-foreground">{message}</p>
      )}

      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            value={title}
            maxLength={200}
            placeholder="A great headline"
            className="h-12 text-lg font-semibold"
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="excerpt">Excerpt</Label>
          <Textarea
            id="excerpt"
            value={excerpt}
            maxLength={300}
            placeholder="One or two sentences shown on the post card"
            onChange={(e) => setExcerpt(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="cover">Cover image</Label>
          {coverImage && (
            <img
              src={coverImage}
              alt="Cover preview"
              className="aspect-video w-full object-cover"
            />
          )}
          <div className="flex items-center gap-2">
            <Input
              id="cover"
              type="file"
              accept="image/*"
              disabled={uploading}
              className="h-auto py-2"
              onChange={(e) => {
                onCoverSelected(e.target.files?.[0])
                e.target.value = ""
              }}
            />
            {coverImage && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCoverImage("")}
              >
                Remove
              </Button>
            )}
          </div>
          {uploading && (
            <span className="text-xs text-muted-foreground">Uploading…</span>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label>Content</Label>
          <div className="border">
            <SimpleEditor
              content={initialDoc}
              onChange={(doc) => (contentRef.current = JSON.stringify(doc))}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

/** Remounts the editor when switching between "new" and an existing post. */
export default function PostEditorRoute() {
  const { id } = useParams()
  return <PostEditor key={id ?? "new"} />
}
