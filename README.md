# Blog CMS

A blog content management system built during **Internpreneur 6.0** (TSIG × Atlas AI Labs).
Write, draft, publish and manage posts with a rich-text editor, backed by Appwrite.

**Stack:** React 19 · TypeScript · Vite · Tailwind CSS 4 · shadcn/ui · Tiptap · Jotai · React Router 7 · Appwrite

## Features

- Public blog: home page with post cards and a clean reading page for each post
- Email/password sign up, sign in and sign out (Appwrite Auth), protected dashboard
- Tiptap rich-text editor: headings, lists, task lists, quotes, code, highlight, links, alignment, images
- Draft / publish workflow, edit, unpublish and delete from the dashboard
- Cover images and in-editor image uploads (Appwrite Storage)
- Dark / light mode
- **Demo mode:** with no Appwrite keys the app runs on a browser-only backend, so you can try everything immediately

## Getting started

```bash
pnpm install
pnpm dev
```

Open http://localhost:5173. Without a `.env` file the app starts in **demo mode**
(data lives in your browser's localStorage and a sample post is seeded).

Other scripts: `pnpm build`, `pnpm preview`, `pnpm lint`, `pnpm typecheck`, `pnpm format`.

## Connect Appwrite

1. Create a project at [cloud.appwrite.io](https://cloud.appwrite.io) and add a **Web platform** with hostname `localhost` (add your deployed domain later).
2. **Databases → create a database**, then create a table named `posts` with these columns:

   | Column       | Type     | Size  | Required |
   | ------------ | -------- | ----- | -------- |
   | `title`      | varchar  | 200   | yes      |
   | `slug`       | varchar  | 100   | yes      |
   | `excerpt`    | varchar  | 300   | no       |
   | `content`    | longtext | –     | yes      |
   | `coverImage` | varchar  | 2048  | no       |
   | `status`     | varchar  | 20    | yes      |
   | `authorId`   | varchar  | 36    | yes      |
   | `authorName` | varchar  | 128   | no       |

   Indexes: `slug` (unique), `status` (key), `authorId` (key).

   Table settings → Permissions: give **Create** to the role `Users`, and turn **Row security** on.
   (The app sets per-row permissions: published posts are readable by anyone, drafts only by their author.)
3. **Storage → create a bucket** (e.g. `post-images`, max 5 MB). Give **Create** to the role `Users`.
4. Copy `.env.example` to `.env` and fill in the IDs:

   ```
   VITE_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
   VITE_APPWRITE_PROJECT_ID=...
   VITE_APPWRITE_DATABASE_ID=...
   VITE_APPWRITE_POSTS_TABLE_ID=...
   VITE_APPWRITE_BUCKET_ID=...
   ```
5. Restart `pnpm dev`. The "Demo mode" banner disappears once all five values are set.

## Project structure

```
src/
  app.tsx                     route table
  pages/                      home, login, post-page, dashboard, post-editor
  components/
    app/                      site layout, protected route, post card, post renderer
    ui/                       button, card, input/textarea/label (shadcn style)
    tiptap-*/                 Tiptap editor, toolbar and node components
  services/
    types.ts                  Post / User / Backend contracts
    appwrite-backend.ts       auth + database + storage via Appwrite
    local-backend.ts          localStorage demo backend
    index.ts                  picks a backend from the env vars
  hooks/use-auth.ts           session bootstrap + sign in/up/out
  atoms/auth-atom.ts          Jotai auth state
  lib/                        config, post helpers, Tiptap utils
```

Posts are stored as Tiptap JSON in the `content` column and rendered read-only
with the same extensions, so there is no raw-HTML injection.

## Ideas for next steps

Tags and categories, search, pagination, comments, SEO meta tags, an admin role, and deployment (Vercel / Netlify / Appwrite Sites).
