import path from "path"
import { moduleProviderLoader } from "@medusajs/framework/modules-sdk"
import { createMedusaContainer } from "@medusajs/framework/utils"

const providerPath = path.dirname(
  require.resolve("@froze-labs/medusa-plugin-posti/providers/posti")
)

function loadProvider(options: Record<string, unknown>) {
  return moduleProviderLoader({
    container: createMedusaContainer(),
    providers: [{ resolve: providerPath, id: "posti", options }],
    registerServiceFn: async () => {},
  })
}

describe("Posti provider options at startup", () => {
  it("makes Medusa's provider loader fail on invalid options, without leaking values", async () => {
    const loading = loadProvider({ clientId: "test-client-id", clientSecret: "SECRET999" })

    await expect(loading).rejects.toThrow("Posti plugin: invalid options: environment: required")
    await expect(loading).rejects.not.toThrow("SECRET999")
  })

  it("loads with valid options", async () => {
    await expect(
      loadProvider({ environment: "test", clientId: "test-client-id", clientSecret: "test-client-secret" })
    ).resolves.not.toThrow()
  })
})
