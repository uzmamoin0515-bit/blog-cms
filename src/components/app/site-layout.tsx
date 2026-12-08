import { Link, NavLink, Outlet, useNavigate } from "react-router"
import { Moon, Sun } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { useTheme } from "@/components/theme-provider"
import { useAuth } from "@/hooks/use-auth"
import { backend } from "@/services"

function ThemeButton() {
  const { theme, setTheme } = useTheme()
  const isDark =
    theme === "dark" ||
    (theme === "system" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches)
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      {isDark ? <Sun /> : <Moon />}
    </Button>
  )
}

export function SiteLayout() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      {backend.mode === "local" && (
        <div className="bg-muted px-4 py-2 text-center text-xs text-muted-foreground">
          Demo mode: data is stored in this browser only. Add your Appwrite keys
          to <code>.env</code> to go live.
        </div>
      )}
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <Link to="/" className="text-sm font-bold tracking-widest uppercase">
            Blog CMS
          </Link>
          <nav className="flex items-center gap-1">
            {user && (
              <NavLink
                to="/dashboard"
                className={buttonVariants({ variant: "ghost", size: "sm" })}
              >
                Dashboard
              </NavLink>
            )}
            {user ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={async () => {
                  await signOut()
                  navigate("/")
                }}
              >
                Sign out
              </Button>
            ) : (
              <Link
                to="/login"
                className={buttonVariants({ variant: "ghost", size: "sm" })}
              >
                Sign in
              </Link>
            )}
            <ThemeButton />
          </nav>
        </div>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t py-6 text-center text-xs text-muted-foreground">
        Built by TSIG · Internpreneur 6.0
      </footer>
    </div>
  )
}
