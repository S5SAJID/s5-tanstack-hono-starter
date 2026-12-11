import { createFileRoute } from "@tanstack/react-router"
import backendHandler from "../../../backend"

const serve = async ({ request }: { request: Request }) => {
  return backendHandler.fetch(request)
}

// Route all api requests to the hono server
export const Route = createFileRoute("/api/$")({
  server: {
    handlers: {
      GET: serve,
      POST: serve,
      PUT: serve,
      DELETE: serve,
      PATCH: serve,
      OPTIONS: serve,
      HEAD: serve,
    },
  },
})
