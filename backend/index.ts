import { Hono } from "hono"
import { logger } from "hono/logger"
import collectionsHandler from "./endpoints/collections"
import productsHandler from "./endpoints/products"
import publicHandler from "./endpoints/public"
import storesHandler from "./endpoints/stores"
import { auth } from "./lib/auth"
import { authMiddleware, type AuthContext } from "./middlewares"

const app = new Hono<AuthContext>()
  .basePath("/api")
  .use(logger())
  .post("/message", async (c) => c.json({ message: "hello" }))
  .route("/public", publicHandler)
  .on(["POST", "GET"], "/auth/*", (c) => auth.handler(c.req.raw))
  .use(authMiddleware)
  .route("/stores", storesHandler)
  .route("/products", productsHandler)
  .route("/collections", collectionsHandler)

export default app
export type AppType = typeof app
