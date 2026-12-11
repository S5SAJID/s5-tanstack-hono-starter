import { eq } from "drizzle-orm"
import { createMiddleware } from "hono/factory"
import { db } from "./db"
import { storesTable } from "./db/schema"
import { auth } from "./lib/auth"

export type AuthContext = {
  Variables: {
    session: typeof auth.$Infer.Session
    store: { id: string }
  }
}

export const authMiddleware = createMiddleware<AuthContext>(async (c, next) => {
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  })

  if (!session) {
    return c.json({ error: "Unauthorized" }, { status: 401 })
  }

  const [store] = await db
    .select({ id: storesTable.id })
    .from(storesTable)
    .where(eq(storesTable.userId, session.user.id))

  c.set("session", session)

  if (!store) {
    const isCreateStore = c.req.path === "/stores" && c.req.method === "POST"
    const isCheckSlug = c.req.path === "/stores/check-slug" && c.req.method === "GET"

    if (!isCreateStore && !isCheckSlug) {
      return c.json({ error: "Store not created yet" }, 404)
    }
  }

  c.set("store", store)
  await next()
})
