import { VStack } from "@astryxdesign/core/Layout"
import { Link } from "@astryxdesign/core/Link"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/")({
  component: Home,
})

function Home() {
  return (
    <main>
      <VStack gap={4} align="center" justify="center" style={{ minHeight: "100vh", padding: "2rem" }}>
        <VStack gap={2} align="center" maxWidth={400} style={{ textAlign: "center" }}>
          <h1>Welcome to TanStack Start</h1>
          <p>
            Go to <Link href="/test">Dashboard</Link>, this project is the base for s5sajid's projects. Because this is
            the sweet spot for me for this project.
          </p>
        </VStack>
      </VStack>
    </main>
  )
}
