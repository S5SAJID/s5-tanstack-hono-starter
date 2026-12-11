import { zValidator } from "@hono/zod-validator"
import { and, desc, eq } from "drizzle-orm"
import { Hono } from "hono"
import { db } from "../db"
import { collectionsTable } from "../db/schema"
import type { AuthContext } from "../middlewares"
import { nonEmptyPartial, slugify } from "../utils"
import { collectionCreateSchema, onlyIdSchema } from "../validators"

const app = new Hono<AuthContext>()
  .get("/", async (c) => {
    const store = c.var.store
    const collections = await db
      .select()
      .from(collectionsTable)
      .where(eq(collectionsTable.storeId, store.id))
      .orderBy(desc(collectionsTable.createdAt))
    return c.json(collections)
  })
  .get("/:slug", async (c) => {
    const { slug } = c.req.param()
    const store = c.var.store
    const [collection] = await db
      .select()
      .from(collectionsTable)
      .where(and(eq(collectionsTable.storeId, store.id), eq(collectionsTable.slug, slug)))
    if (!collection) {
      return c.json({ error: "No collection found." }, 404)
    }
    return c.json(collection)
  })
  .post("/", zValidator("json", collectionCreateSchema), async (c) => {
    const data = c.req.valid("json")
    const store = c.var.store

    try {
      const [collection] = await db
        .insert(collectionsTable)
        .values({
          ...data,
          storeId: store.id,
          slug: slugify(data.name),
        })
        .returning()
      return c.json(collection, 201)
    } catch {
      return c.json({ error: "An error occurred while creating the collection. Please try again." }, 500)
    }
  })
  .put(
    "/:id",
    zValidator("param", onlyIdSchema),
    zValidator("json", nonEmptyPartial(collectionCreateSchema)),
    async (c) => {
      const data = c.req.valid("json")
      const store = c.var.store
      const { id } = c.req.valid("param")

      try {
        const [collection] = await db
          .update(collectionsTable)
          .set(data)
          .where(and(eq(collectionsTable.id, id), eq(collectionsTable.storeId, store.id)))
          .returning()
        if (!collection) {
          return c.json({ error: "Collection not found." }, 404)
        }
        return c.json(collection)
      } catch {
        return c.json({ error: "An error occurred while updating the collection. Please try again." }, 500)
      }
    },
  )
  .delete("/:id", zValidator("param", onlyIdSchema), async (c) => {
    const store = c.var.store
    const { id } = c.req.valid("param")

    try {
      const [collection] = await db
        .delete(collectionsTable)
        .where(and(eq(collectionsTable.id, id), eq(collectionsTable.storeId, store.id)))
        .returning({ id: collectionsTable.id })
      if (!collection) {
        return c.json({ error: "Collection not found." }, 404)
      }
      return c.json({ message: "Collection deleted successfully." })
    } catch {
      return c.json({ error: "An error occurred while deleting the collection. Please try again." }, 500)
    }
  })

export default app
