import { zValidator } from "@hono/zod-validator"
import { and, desc, eq } from "drizzle-orm"
import { Hono } from "hono"
import { db } from "../db"
import { productsTable } from "../db/schema"
import type { AuthContext } from "../middlewares"
import { nonEmptyPartial, slugify } from "../utils"
import { onlyIdSchema, productCreateSchema } from "../validators"

const app = new Hono<AuthContext>()
  .get("/", async (c) => {
    const store = c.var.store
    const products = await db
      .select()
      .from(productsTable)
      .where(eq(productsTable.storeId, store.id))
      .orderBy(desc(productsTable.createdAt))
    return c.json(products)
  })
  .get("/:slug", async (c) => {
    const { slug } = c.req.param()
    const store = c.var.store
    const [product] = await db
      .select()
      .from(productsTable)
      .where(and(eq(productsTable.storeId, store.id), eq(productsTable.slug, slug)))
      .orderBy(desc(productsTable.createdAt))
    if (!product) {
      return c.json({ error: "No product found" }, 404)
    }
    return c.json(product)
  })
  .post("/", zValidator("json", productCreateSchema), async (c) => {
    const data = c.req.valid("json")
    const store = c.var.store

    try {
      const [product] = await db
        .insert(productsTable)
        .values({
          ...data,
          storeId: store.id,
          slug: slugify(data.name),
        })
        .returning()
      return c.json(product, 201)
    } catch (error) {
      return c.json(
        {
          error: "An error occurred while creating the product, Please try again.",
        },
        500,
      )
    }
  })
  .put(
    "/:id",
    zValidator("param", onlyIdSchema),
    zValidator("json", nonEmptyPartial(productCreateSchema)),
    async (c) => {
      const data = c.req.valid("json")
      const store = c.var.store
      const { id } = c.req.valid("param")

      try {
        const [product] = await db
          .update(productsTable)
          .set(data)
          .where(and(eq(productsTable.id, id), eq(productsTable.storeId, store.id)))
          .returning()
        if (!product) {
          return c.json({ error: "Product not found." }, 404)
        }
        return c.json(product)
      } catch (error) {
        console.error(error)
        return c.json(
          {
            error: "An error occurred while updating the product. Please try again.",
          },
          500,
        )
      }
    },
  )
  .delete("/:id", zValidator("param", onlyIdSchema), async (c) => {
    const store = c.var.store
    const { id } = c.req.valid("param")
    try {
      const [product] = await db
        .delete(productsTable)
        .where(and(eq(productsTable.id, id), eq(productsTable.storeId, store.id)))
        .returning({ id: productsTable.id })
      if (!product) {
        return c.json({ error: "Product not found." }, 404)
      }
      return c.json({ message: "Product deleted successfully." })
    } catch (error) {
      return c.json(
        {
          error: "An error occurred while deleting the product, Please try again.",
        },
        500,
      )
    }
  })

export default app
