import { backendClient } from "#/lib/backend-client.ts"
import { Button } from "@astryxdesign/core/Button"
import { VStack } from "@astryxdesign/core/Layout"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/_app/test")({
  component: Home,
})

function Home() {
  const onClick = async () => {
    const request = await backendClient.message.$post()
    const responce = await request.json()
    alert(responce.message)
  }

  return (
    <main>
      <VStack gap={4} align="center" justify="center" style={{ minHeight: "100%", padding: "2rem" }}>
        <VStack gap={2} align="center">
          <h1>Welcome to TanStack Start</h1>
          <p>
            Edit <code>src/routes/index.tsx</code> to start building your app.
          </p>
        </VStack>

        <VStack gap={2} align="center">
          <Button label="Fetch API Endpoint" onClick={onClick} />
        </VStack>
      </VStack>
    </main>
  )
}
