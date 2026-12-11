import { hc } from "hono/client"
import type { AppType } from "../../backend"

const customFetch: typeof fetch = async (input, init) => {
  if (import.meta.env.SSR) {
    const { default: backendHandler } = await import("../../backend")
    const req = new Request(input, init)
    return backendHandler.fetch(req)
  }
  return fetch(input, init)
}

const baseUrl = (
  import.meta.env.SSR ? import.meta.env.VITE_BASE_URL || "http://localhost:3000" : window.location.origin
) as string

export const backendClient = hc<AppType>(baseUrl, {
  fetch: customFetch,
}).api
