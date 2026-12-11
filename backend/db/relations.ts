import { defineRelations } from "drizzle-orm"
import * as schema from "./schema"

export const relations = defineRelations(schema, (r) => ({
  usersTable: {
    sessionsTables: r.many.sessionsTable(),
    accountsTables: r.many.accountsTable(),
  },
  sessionsTable: {
    usersTable: r.one.usersTable({
      from: r.sessionsTable.userId,
      to: r.usersTable.id,
    }),
  },
  accountsTable: {
    usersTable: r.one.usersTable({
      from: r.accountsTable.userId,
      to: r.usersTable.id,
    }),
  },
  storesTable: {
    products: r.many.productsTable(),
    collections: r.many.collectionsTable(),
    user: r.one.usersTable({
      from: r.storesTable.userId,
      to: r.usersTable.id,
    }),
  },
  productsTable: {
    store: r.one.storesTable({
      from: r.productsTable.storeId,
      to: r.storesTable.id,
    }),
    collection: r.one.collectionsTable({
      from: r.productsTable.collectionId,
      to: r.collectionsTable.id,
    }),
  },
  collectionsTable: {
    store: r.one.storesTable({
      from: r.collectionsTable.storeId,
      to: r.storesTable.id,
    }),
    products: r.many.productsTable(),
  },
}))
