import { defineConfig } from "drizzle-kit"

export default defineConfig({
  out: "./backend/drizzle",
  schema: "./backend/db/schema.ts",
  dialect: "postgresql",
  driver: "pglite",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
})
