import { db } from "@/server/db/client";

export async function createContext() {
  // If you later add auth, inject user here.
  return { db };
}

export type Context = Awaited<typeof createContext>;