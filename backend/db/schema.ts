import { sql } from "drizzle-orm"
import { decimal, foreignKey, snakeCase, text, timestamp, unique, uuid, varchar } from "drizzle-orm/pg-core"
import { usersTable } from "./auth.schema"

export const storesTable = snakeCase.table(
  "stores",
  {
    id: uuid().primaryKey().defaultRandom(),
    name: varchar({ length: 255 }).notNull(),
    slug: varchar({ length: 255 }).notNull().unique(),
    description: varchar({ length: 500 }).notNull(),
    heroTitle: varchar({ length: 255 }),
    heroDescription: varchar({ length: 500 }),
    contactNo: varchar({ length: 100 }),
    address: varchar({ length: 255 }),
    userId: text()
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [unique("user_store_unique_idx").on(table.userId)],
)

export const productsTable = snakeCase.table(
  "products",
  {
    id: uuid().primaryKey().defaultRandom(),
    name: varchar({ length: 255 }).notNull(),
    slug: varchar({ length: 255 }).notNull(),
    description: varchar({ length: 500 }).notNull(),
    price: decimal({ scale: 2, precision: 10 }).notNull(),
    compareAtPrice: decimal({ scale: 2, precision: 10 }),
    images: text()
      .array()
      .default(sql`'{}'::text[]`),
    collectionId: uuid(),
    storeId: uuid()
      .notNull()
      .references(() => storesTable.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    unique("product_store_unique_slug_idx").on(table.storeId, table.slug),
    foreignKey({
      name: "product_collection_store_fk",
      columns: [table.collectionId, table.storeId],
      foreignColumns: [collectionsTable.id, collectionsTable.storeId],
    }).onDelete("set null"),
  ],
)

export const collectionsTable = snakeCase.table(
  "collections",
  {
    id: uuid().primaryKey().defaultRandom(),
    name: varchar({ length: 255 }).notNull(),
    slug: varchar({ length: 255 }).notNull(),
    description: varchar({ length: 500 }).notNull(),
    storeId: uuid()
      .notNull()
      .references(() => storesTable.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    unique("collection_store_unique_slug_idx").on(table.storeId, table.slug),
    unique("collection_id_store_unique").on(table.id, table.storeId),
  ],
)

export * from "./auth.schema"
