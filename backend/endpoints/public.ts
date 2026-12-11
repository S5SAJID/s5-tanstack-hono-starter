import { Hono } from "hono"
import { zValidator } from "@hono/zod-validator"
import { db } from "../db"
import {
  collectionSlugParamSchema,
  productSlugParamSchema,
  publicProductsQuerySchema,
  storeSlugParamSchema,
} from "../validators"

const app = new Hono()
  .get("/:storeSlug", zValidator("param", storeSlugParamSchema), async (c) => {
    const { storeSlug } = c.req.valid("param")
    const store = await db.query.storesTable.findFirst({
      where: { slug: storeSlug },
      with: {
        products: {
          limit: 8,
          orderBy: { createdAt: "desc" },
        },
        collections: true,
      },
    })

    if (!store) {
      return c.json({ error: "Store not found" }, 404)
    }

    return c.json(store)
  })
  .get("/:storeSlug/store", zValidator("param", storeSlugParamSchema), async (c) => {
    const { storeSlug } = c.req.valid("param")
    const store = await db.query.storesTable.findFirst({
      where: { slug: storeSlug },
    })

    if (!store) {
      return c.json({ error: "Store not found" }, 404)
    }

    return c.json(store)
  })
  .get("/:storeSlug/collections", zValidator("param", storeSlugParamSchema), async (c) => {
    const { storeSlug } = c.req.valid("param")

    const store = await db.query.storesTable.findFirst({
      where: { slug: storeSlug },
      columns: { id: true },
    })

    if (!store) {
      return c.json({ error: "Store not found" }, 404)
    }

    const collections = await db.query.collectionsTable.findMany({
      where: { storeId: store.id },
      orderBy: { createdAt: "desc" },
    })

    return c.json(collections)
  })
  .get("/:storeSlug/collections/:collectionSlug", zValidator("param", collectionSlugParamSchema), async (c) => {
    const { storeSlug, collectionSlug } = c.req.valid("param")

    const store = await db.query.storesTable.findFirst({
      where: { slug: storeSlug },
      columns: { id: true },
    })

    if (!store) {
      return c.json({ error: "Store not found" }, 404)
    }

    const collection = await db.query.collectionsTable.findFirst({
      where: {
        storeId: store.id,
        slug: collectionSlug,
      },
      with: {
        products: true,
      },
    })

    if (!collection) {
      return c.json({ error: "Collection not found" }, 404)
    }

    return c.json(collection)
  })
  .get(
    "/:storeSlug/products",
    zValidator("param", storeSlugParamSchema),
    zValidator("query", publicProductsQuerySchema),
    async (c) => {
      const { storeSlug } = c.req.valid("param")
      const { collection: collectionSlug } = c.req.valid("query")

      const store = await db.query.storesTable.findFirst({
        where: { slug: storeSlug },
        columns: { id: true },
      })

      if (!store) {
        return c.json({ error: "Store not found" }, 404)
      }

      if (collectionSlug) {
        const collection = await db.query.collectionsTable.findFirst({
          where: { storeId: store.id, slug: collectionSlug },
          columns: { id: true },
        })

        if (!collection) {
          return c.json({ error: "Collection not found" }, 404)
        }

        const products = await db.query.productsTable.findMany({
          where: { storeId: store.id, collectionId: collection.id },
          orderBy: { createdAt: "desc" },
        })

        return c.json(products)
      }

      const products = await db.query.productsTable.findMany({
        where: { storeId: store.id },
        orderBy: { createdAt: "desc" },
      })

      return c.json(products)
    },
  )
  .get("/:storeSlug/products/:productSlug", zValidator("param", productSlugParamSchema), async (c) => {
    const { storeSlug, productSlug } = c.req.valid("param")

    const store = await db.query.storesTable.findFirst({
      where: { slug: storeSlug },
      columns: { id: true },
    })

    if (!store) {
      return c.json({ error: "Store not found" }, 404)
    }

    const product = await db.query.productsTable.findFirst({
      where: {
        storeId: store.id,
        slug: productSlug,
      },
      with: {
        collection: true,
      },
    })

    if (!product) {
      return c.json({ error: "Product not found" }, 404)
    }

    return c.json(product)
  })

export default app
