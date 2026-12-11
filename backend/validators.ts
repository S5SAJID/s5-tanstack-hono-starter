import { createSelectSchema } from "drizzle-zod"
import { z } from "zod"
import { collectionsTable, productsTable, storesTable } from "./db/schema"

const priceSchema = z.string().regex(/^\d+(\.\d{2})?$/, "Enter a valid amount (e.g. 500 or 500.00)")

export const productCreateSchema = createSelectSchema(productsTable, {
  name: (schema) => schema.min(1, "Product name is required").max(100, "Name must be 100 characters or less"),
  description: (schema) =>
    schema.min(1, "Description is required").max(500, "Description is too long (max 500 characters)"),
  price: priceSchema.min(1, "Price is required"),
  compareAtPrice: priceSchema.nullable().optional(),
  images: z
    .array(z.url("Invalid image URL"))
    .min(1, "Upload at least one product image")
    .max(5, "You can upload up to 5 images"),
  collectionId: z.uuid("Select a valid collection").nullable().optional(),
}).omit({
  id: true,
  createdAt: true,
  storeId: true,
  slug: true,
})

export const onlyIdSchema = z.object({ id: z.uuid() })

const slugSchema = z
  .string()
  .min(1, "Slug is required")
  .max(100, "Slug must be 100 characters or less")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug may only contain lowercase letters, numbers, and hyphens")

export const storeUpdateSchema = createSelectSchema(storesTable, {
  name: (schema) => schema.min(1, "Store name is required").max(100, "Name must be 100 characters or less"),
  description: (schema) =>
    schema.min(1, "Description is required").max(500, "Description is too long (max 500 characters)"),
  slug: slugSchema,
  heroTitle: (schema) => schema.max(255, "Hero title is too long (max 255 characters)").optional(),
  heroDescription: (schema) => schema.max(500, "Hero description is too long (max 500 characters)").optional(),
  contactNo: (schema) =>
    schema
      .regex(
        /^(?:0\d{9,14}|\+[1-9]\d{6,14})$/,
        "Enter a valid mobile number starting with 0 or +country code (digits only, no spaces or hyphens)",
      )
      .optional(),
  address: (schema) => schema.max(255, "Address is too long (max 255 characters)").optional(),
}).omit({
  id: true,
  createdAt: true,
  userId: true,
})

export const slugAvailabilitySchema = z.object({ slug: slugSchema })

export const storeSlugParamSchema = z.object({
  storeSlug: slugSchema,
})

export const collectionSlugParamSchema = z.object({
  storeSlug: slugSchema,
  collectionSlug: slugSchema,
})

export const productSlugParamSchema = z.object({
  storeSlug: slugSchema,
  productSlug: slugSchema,
})

export const publicProductsQuerySchema = z.object({
  collection: slugSchema.optional(),
})

export const collectionCreateSchema = createSelectSchema(collectionsTable, {
  name: (schema) => schema.min(1, "Collection name is required").max(100, "Name must be 100 characters or less"),
  description: (schema) =>
    schema.min(1, "Description is required").max(500, "Description is too long (max 500 characters)"),
}).omit({
  id: true,
  createdAt: true,
  storeId: true,
  slug: true,
})
