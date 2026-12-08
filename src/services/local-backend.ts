/**
 * Browser-only demo backend (localStorage). Used automatically when the
 * Appwrite env vars are not set, so the project runs with zero setup.
 * NOT for production: data never leaves this browser.
 */
import { uniqueSlug } from "@/lib/post-utils"
import type { Backend, Post, User } from "./types"

const KEYS = {
  users: "blogcms:users",
  session: "blogcms:session",
  posts: "blogcms:posts",
}

interface StoredUser extends User {
  passwordHash: string
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    throw new Error(
      "Browser storage is full. Remove some posts or images, or configure Appwrite."
    )
  }
}

async function hash(text: string): Promise<string> {
  const data = new TextEncoder().encode(text)
  const digest = await crypto.subtle.digest("SHA-256", data)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
}

const publicUser = ({ id, name, email }: StoredUser): User => ({
  id,
  name,
  email,
})

const currentUser = (): User | null => {
  const id = localStorage.getItem(KEYS.session)
  const user = read<StoredUser[]>(KEYS.users, []).find((u) => u.id === id)
  return user ? publicUser(user) : null
}

const allPosts = () => read<Post[]>(KEYS.posts, [])
const byNewest = (a: Post, b: Post) => b.createdAt.localeCompare(a.createdAt)

function seed() {
  if (localStorage.getItem(KEYS.posts) !== null) return
  const now = new Date().toISOString()
  const doc = {
    type: "doc",
    content: [
      {
        type: "heading",
        attrs: { level: 2 },
        content: [{ type: "text", text: "A CMS you can actually use" }],
      },
      {
        type: "paragraph",
        content: [
          {
            type: "text",
            text: "This is a sample post running on the local demo backend. Create an account, open the dashboard and write your own — formatting, images, drafts and publishing all work.",
          },
        ],
      },
      {
        type: "bulletList",
        content: [
          "Rich text editing with Tiptap",
          "Draft and publish workflow",
          "Appwrite for auth, database and storage",
        ].map((text) => ({
          type: "listItem",
          content: [{ type: "paragraph", content: [{ type: "text", text }] }],
        })),
      },
    ],
  }
  write(KEYS.posts, [
    {
      id: "welcome",
      title: "Welcome to Blog CMS",
      slug: "welcome-to-blog-cms",
      excerpt: "A quick tour of what this content management system can do.",
      content: JSON.stringify(doc),
      coverImage: "",
      status: "published",
      authorId: "system",
      authorName: "Blog CMS",
      createdAt: now,
      updatedAt: now,
    } satisfies Post,
  ])
}

const delay = (ms = 120) => new Promise((r) => setTimeout(r, ms))

export const localBackend: Backend = {
  mode: "local",

  auth: {
    async getCurrentUser() {
      return currentUser()
    },
    async signIn(email, password) {
      const users = read<StoredUser[]>(KEYS.users, [])
      const passwordHash = await hash(password)
      const user = users.find(
        (u) =>
          u.email === email.toLowerCase() && u.passwordHash === passwordHash
      )
      if (!user) throw new Error("Invalid email or password.")
      localStorage.setItem(KEYS.session, user.id)
      return publicUser(user)
    },
    async signUp(name, email, password) {
      const users = read<StoredUser[]>(KEYS.users, [])
      if (users.some((u) => u.email === email.toLowerCase()))
        throw new Error("An account with this email already exists.")
      const user: StoredUser = {
        id: crypto.randomUUID(),
        name,
        email: email.toLowerCase(),
        passwordHash: await hash(password),
      }
      write(KEYS.users, [...users, user])
      localStorage.setItem(KEYS.session, user.id)
      return publicUser(user)
    },
    async signOut() {
      localStorage.removeItem(KEYS.session)
    },
  },

  posts: {
    async listPublished() {
      seed()
      return allPosts()
        .filter((p) => p.status === "published")
        .sort(byNewest)
    },
    async listMine(user) {
      return allPosts()
        .filter((p) => p.authorId === user.id)
        .sort(byNewest)
    },
    async getBySlug(slug) {
      seed()
      const post = allPosts().find((p) => p.slug === slug)
      if (!post) return null
      return post.status === "published" || post.authorId === currentUser()?.id
        ? post
        : null
    },
    async getById(id) {
      const post = allPosts().find((p) => p.id === id)
      return post && post.authorId === currentUser()?.id ? post : null
    },
    async create(user, input) {
      const now = new Date().toISOString()
      const post: Post = {
        ...input,
        id: crypto.randomUUID(),
        slug: uniqueSlug(input.title),
        authorId: user.id,
        authorName: user.name,
        createdAt: now,
        updatedAt: now,
      }
      write(KEYS.posts, [post, ...allPosts()])
      return post
    },
    async update(user, id, input) {
      const posts = allPosts()
      const index = posts.findIndex((p) => p.id === id)
      if (index === -1 || posts[index].authorId !== user.id)
        throw new Error("Post not found.")
      const updated: Post = {
        ...posts[index],
        ...input,
        updatedAt: new Date().toISOString(),
      }
      posts[index] = updated
      write(KEYS.posts, posts)
      return updated
    },
    async remove(id) {
      const user = currentUser()
      write(
        KEYS.posts,
        allPosts().filter((p) => !(p.id === id && p.authorId === user?.id))
      )
    },
  },

  files: {
    async upload(file, onProgress, signal) {
      for (let p = 0; p <= 100; p += 25) {
        if (signal?.aborted) throw new Error("Upload cancelled")
        onProgress?.(p)
        await delay(40)
      }
      return new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result as string)
        reader.onerror = () => reject(new Error("Could not read the file."))
        reader.readAsDataURL(file)
      })
    },
  },
}
