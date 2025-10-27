import { db } from "@/server/db/client";

export async function createContext() {
 return { db };
}

export type Context = Awaited<typeof createContext>;