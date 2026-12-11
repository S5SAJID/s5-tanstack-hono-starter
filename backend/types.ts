import { z } from "zod"
import { collectionsTable, productsTable, storesTable } from "./db/schema"
import { collectionCreateSchema, productCreateSchema, storeUpdateSchema } from "./validators"

type SerializeModel<T> = Omit<T, "createdAt" | "updatedAt"> & {
  createdAt: string
} & (T extends { updatedAt: any } ? { updatedAt: string } : {})

export type Product = SerializeModel<typeof productsTable.$inferSelect>
export type ProductCreate = z.infer<typeof productCreateSchema>

export type Collection = SerializeModel<typeof collectionsTable.$inferSelect>
export type CollectionCreate = z.infer<typeof collectionCreateSchema>

export type Store = SerializeModel<typeof storesTable.$inferSelect>
export type StoreCreate = z.infer<typeof storeUpdateSchema>
