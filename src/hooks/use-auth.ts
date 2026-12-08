import { useCallback, useEffect } from "react"
import { useAtom, useSetAtom } from "jotai"

import { authReadyAtom, userAtom } from "@/atoms/auth-atom"
import { backend } from "@/services"

/** Call once near the root to restore the session on page load. */
export function useAuthBootstrap() {
  const setUser = useSetAtom(userAtom)
  const setReady = useSetAtom(authReadyAtom)

  useEffect(() => {
    let cancelled = false
    backend.auth
      .getCurrentUser()
      .then((u) => !cancelled && setUser(u))
      .finally(() => !cancelled && setReady(true))
    return () => {
      cancelled = true
    }
  }, [setUser, setReady])
}

export function useAuth() {
  const [user, setUser] = useAtom(userAtom)
  const [ready] = useAtom(authReadyAtom)

  const signIn = useCallback(
    async (email: string, password: string) =>
      setUser(await backend.auth.signIn(email, password)),
    [setUser]
  )
  const signUp = useCallback(
    async (name: string, email: string, password: string) =>
      setUser(await backend.auth.signUp(name, email, password)),
    [setUser]
  )
  const signOut = useCallback(async () => {
    await backend.auth.signOut()
    setUser(null)
  }, [setUser])

  return { user, ready, signIn, signUp, signOut }
}
