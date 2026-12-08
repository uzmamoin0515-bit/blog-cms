export interface User {
  id: string
  name: string
  email: string
}

export type PostStatus = "draft" | "published"

export interface Post {
  id: string
  title: string
  slug: string
  excerpt: string
  /** Tiptap document, serialised as a JSON string */
  content: string
  coverImage: string
  status: PostStatus
  authorId: string
  authorName: string
  createdAt: string
  updatedAt: string
}

export interface PostInput {
  title: string
  excerpt: string
  content: string
  coverImage: string
  status: PostStatus
}

export interface Backend {
  mode: "appwrite" | "local"
  auth: {
    getCurrentUser(): Promise<User | null>
    signIn(email: string, password: string): Promise<User>
    signUp(name: string, email: string, password: string): Promise<User>
    signOut(): Promise<void>
  }
  posts: {
    listPublished(): Promise<Post[]>
    listMine(user: User): Promise<Post[]>
    getBySlug(slug: string): Promise<Post | null>
    getById(id: string): Promise<Post | null>
    create(user: User, input: PostInput): Promise<Post>
    update(user: User, id: string, input: Partial<PostInput>): Promise<Post>
    remove(id: string): Promise<void>
  }
  files: {
    upload(
      file: File,
      onProgress?: (percent: number) => void,
      signal?: AbortSignal
    ): Promise<string>
  }
}
