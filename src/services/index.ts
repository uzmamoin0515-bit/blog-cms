import { isAppwriteConfigured } from "@/lib/config"
import { appwriteBackend } from "./appwrite-backend"
import { localBackend } from "./local-backend"

export const backend = isAppwriteConfigured ? appwriteBackend : localBackend
export { errorMessage } from "./appwrite-backend"
export type * from "./types"
