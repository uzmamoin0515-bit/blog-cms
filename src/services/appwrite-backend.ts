import {
  Account,
  AppwriteException,
  Client,
  ID,
  Permission,
  Query,
  Role,
  Storage,
  TablesDB,
  type Models,
} from "appwrite"

import { config } from "@/lib/config"
import { uniqueSlug } from "@/lib/post-utils"
import type { Backend, Post, PostInput, User } from "./types"

// Clients are created lazily so importing this module never throws when the
// Appwrite env vars are missing (the app then uses the local demo backend).
let clients: { account: Account; tables: TablesDB; storage: Storage } | null =
  null

function sdk() {
  if (!clients) {
    const client = new Client()
      .setEndpoint(config.endpoint!)
      .setProject(config.projectId!)
    clients = {
      account: new Account(client),
      tables: new TablesDB(client),
      storage: new Storage(client),
    }
  }
  return clients
}

const databaseId = () => config.databaseId!
const tableId = () => config.postsTableId!
const bucketId = () => config.bucketId!

const toUser = (u: Models.User<Models.Preferences>): User => ({
  id: u.$id,
  name: u.name || u.email,
  email: u.email,
})

const toPost = (r: Models.DefaultRow): Post => ({
  id: r.$id,
  title: r.title,
  slug: r.slug,
  excerpt: r.excerpt ?? "",
  content: r.content ?? "",
  coverImage: r.coverImage ?? "",
  status: r.status,
  authorId: r.authorId,
  authorName: r.authorName ?? "",
  createdAt: r.$createdAt,
  updatedAt: r.$updatedAt,
})

/** Published posts are world-readable; drafts only by their author. */
const permissionsFor = (userId: string, status: Post["status"]) => [
  ...(status === "published" ? [Permission.read(Role.any())] : []),
  Permission.read(Role.user(userId)),
  Permission.update(Role.user(userId)),
  Permission.delete(Role.user(userId)),
]

export function errorMessage(error: unknown): string {
  if (error instanceof AppwriteException) return error.message
  if (error instanceof Error) return error.message
  return "Something went wrong"
}

async function listRows(queries: string[]): Promise<Post[]> {
  const res = await sdk().tables.listRows({
    databaseId: databaseId(),
    tableId: tableId(),
    queries: [...queries, Query.orderDesc("$createdAt"), Query.limit(100)],
  })
  return res.rows.map(toPost)
}

export const appwriteBackend: Backend = {
  mode: "appwrite",

  auth: {
    async getCurrentUser() {
      try {
        return toUser(await sdk().account.get())
      } catch {
        return null // no active session
      }
    },
    async signIn(email, password) {
      await sdk().account.createEmailPasswordSession({ email, password })
      return toUser(await sdk().account.get())
    },
    async signUp(name, email, password) {
      await sdk().account.create({ userId: ID.unique(), email, password, name })
      await sdk().account.createEmailPasswordSession({ email, password })
      return toUser(await sdk().account.get())
    },
    async signOut() {
      await sdk().account.deleteSession({ sessionId: "current" })
    },
  },

  posts: {
    listPublished: () => listRows([Query.equal("status", "published")]),
    listMine: (user) => listRows([Query.equal("authorId", user.id)]),

    async getBySlug(slug) {
      const rows = await listRows([Query.equal("slug", slug)])
      return rows[0] ?? null
    },
    async getById(id) {
      try {
        return toPost(
          await sdk().tables.getRow({
            databaseId: databaseId(),
            tableId: tableId(),
            rowId: id,
          })
        )
      } catch {
        return null
      }
    },

    async create(user, input: PostInput) {
      const row = await sdk().tables.createRow({
        databaseId: databaseId(),
        tableId: tableId(),
        rowId: ID.unique(),
        data: {
          ...input,
          slug: uniqueSlug(input.title),
          authorId: user.id,
          authorName: user.name,
        },
        permissions: permissionsFor(user.id, input.status),
      })
      return toPost(row)
    },

    async update(user, id, input) {
      const row = await sdk().tables.updateRow({
        databaseId: databaseId(),
        tableId: tableId(),
        rowId: id,
        data: input,
        // Re-apply permissions so publishing/unpublishing changes who can read it.
        permissions: input.status
          ? permissionsFor(user.id, input.status)
          : undefined,
      })
      return toPost(row)
    },

    async remove(id) {
      await sdk().tables.deleteRow({
        databaseId: databaseId(),
        tableId: tableId(),
        rowId: id,
      })
    },
  },

  files: {
    async upload(file, onProgress) {
      const created = await sdk().storage.createFile({
        bucketId: bucketId(),
        fileId: ID.unique(),
        file,
        permissions: [Permission.read(Role.any())],
        onProgress: (p) => onProgress?.(p.progress),
      })
      return sdk().storage.getFileView({
        bucketId: bucketId(),
        fileId: created.$id,
      })
    },
  },
}
