import slug from "slug"
import { z } from "zod"

export const slugify = (text: string) => {
  const base = slug(text).slice(0, 14).replace(/-+$/, "")
  const suffix = Math.random().toString(32).slice(2, 6).padEnd(4, "0")

  return base ? `${base}-${suffix}` : suffix
}

export function nonEmptyPartial<T extends z.ZodRawShape>(schema: z.ZodObject<T>, message = "Payload cannot be empty") {
  return schema.partial().refine((data) => Object.values(data).some((val) => val !== undefined), {
    message,
  })
}
