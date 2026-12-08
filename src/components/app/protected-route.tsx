import { Navigate, Outlet, useLocation } from "react-router"

import { useAuth } from "@/hooks/use-auth"

export function ProtectedRoute() {
  const { user, ready } = useAuth()
  const location = useLocation()

  if (!ready) {
    return (
      <p className="p-10 text-center text-sm text-muted-foreground">Loading…</p>
    )
  }
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />
  return <Outlet />
}
