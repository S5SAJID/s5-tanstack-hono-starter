import { zValidator } from "@hono/zod-validator"
import { and, eq, ne } from "drizzle-orm"
import { Hono } from "hono"
import { db } from "../db"
import { storesTable } from "../db/schema"
import type { AuthContext } from "../middlewares"
import { nonEmptyPartial } from "../utils"
import { slugAvailabilitySchema, storeUpdateSchema } from "../validators"

const app = new Hono<AuthContext>()
  .get("/", async (c) => {
    const [store] = await db.select().from(storesTable).where(eq(storesTable.id, c.var.store.id))
    return c.json(store)
  })
  .get("/check-slug", zValidator("query", slugAvailabilitySchema), async (c) => {
    const { slug } = c.req.valid("query")
    const store = c.var.store

    if (!store) {
      const [existing] = await db
        .select({ id: storesTable.id })
        .from(storesTable)
        .where(and(eq(storesTable.slug, slug)))
      return c.json({ available: !existing })
    }

    const [existing] = await db
      .select({ id: storesTable.id })
      .from(storesTable)
      .where(and(eq(storesTable.slug, slug), ne(storesTable.id, store.id)))

    return c.json({ available: !existing })
  })
  .post("/", zValidator("json", storeUpdateSchema), async (c) => {
    const data = c.req.valid("json")
    if (c.var.store) {
      return c.json({ error: "One store already exists." }, 400)
    }

    const [slugExists] = await db
      .select({ id: storesTable.id })
      .from(storesTable)
      .where(eq(storesTable.slug, data.slug))

    if (slugExists) {
      return c.json({ error: "This slug is already taken." }, 409)
    }

    try {
      const { user } = c.var.session
      const [newStore] = await db
        .insert(storesTable)
        .values({ ...data, userId: user.id })
        .returning()

      return c.json(newStore, 201)
    } catch (error) {
      console.error(error)
      return c.json({ error: "An error occurred while creating the store. Please try again." }, 500)
    }
  })
  .patch("/", zValidator("json", nonEmptyPartial(storeUpdateSchema)), async (c) => {
    const data = c.req.valid("json")
    const store = c.var.store

    if (data.slug) {
      const [slugConflict] = await db
        .select({ id: storesTable.id })
        .from(storesTable)
        .where(and(eq(storesTable.slug, data.slug), ne(storesTable.id, store.id)))

      if (slugConflict) {
        return c.json({ error: "This slug is already taken. Please choose a different one." }, 409)
      }
    }

    try {
      const [updated] = await db.update(storesTable).set(data).where(eq(storesTable.id, store.id)).returning()

      return c.json(updated)
    } catch (error) {
      console.error(error)
      return c.json({ error: "An error occurred while updating the store. Please try again." }, 500)
    }
  })

export default app
