/**
 * Appwrite configuration, read from Vite env vars (see .env.example).
 * When any value is missing the app falls back to a local, browser-only
 * demo backend so it still runs without any setup.
 */
export const config = {
  endpoint: import.meta.env.VITE_APPWRITE_ENDPOINT as string | undefined,
  projectId: import.meta.env.VITE_APPWRITE_PROJECT_ID as string | undefined,
  databaseId: import.meta.env.VITE_APPWRITE_DATABASE_ID as string | undefined,
  postsTableId: import.meta.env.VITE_APPWRITE_POSTS_TABLE_ID as
    | string
    | undefined,
  bucketId: import.meta.env.VITE_APPWRITE_BUCKET_ID as string | undefined,
}

export const isAppwriteConfigured = Object.values(config).every(Boolean)
