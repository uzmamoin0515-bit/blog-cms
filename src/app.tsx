import { Navigate, Route, Routes } from "react-router"

import { SiteLayout } from "@/components/app/site-layout.tsx"
import { ProtectedRoute } from "@/components/app/protected-route.tsx"
import { useAuthBootstrap } from "@/hooks/use-auth.ts"
import Home from "@/pages/home.tsx"
import Login from "@/pages/login.tsx"
import PostPage from "@/pages/post-page.tsx"
import Dashboard from "@/pages/dashboard.tsx"
import PostEditor from "@/pages/post-editor.tsx"

export default function AppRoutes() {
  useAuthBootstrap()
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/posts" element={<Navigate to="/" replace />} />
        <Route path="/posts/:slug" element={<PostPage />} />
        <Route path="/login" element={<Login />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/dashboard/new" element={<PostEditor />} />
          <Route path="/dashboard/edit/:id" element={<PostEditor />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
