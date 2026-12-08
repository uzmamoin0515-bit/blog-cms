import { atom } from "jotai"
import type { User } from "@/services/types"

/** The signed-in user, or null. */
export const userAtom = atom<User | null>(null)
/** False until the initial session check has finished. */
export const authReadyAtom = atom(false)
