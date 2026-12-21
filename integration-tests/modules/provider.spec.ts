import path from "path"
import { moduleIntegrationTestRunner } from "@medusajs/test-utils"
import { Modules } from "@medusajs/framework/utils"
import type { IFulfillmentModuleService } from "@medusajs/framework/types"
import { TEST_DB_NAME } from "../database"

jest.setTimeout(60 * 1000)

moduleIntegrationTestRunner<IFulfillmentModuleService>({
  moduleName: Modules.FULFILLMENT,
  dbName: TEST_DB_NAME,
  // Point at the installed Fulfillment Module so the runner creates its tables.
  resolve: path.dirname(require.resolve("@medusajs/fulfillment")),
  moduleOptions: {
    providers: [
      {
        // The built package, as merchants load it: run `npm run build` first.
        resolve: path.dirname(
          require.resolve("@froze-labs/medusa-plugin-posti/providers/posti")
        ),
        id: "posti",
        options: { environment: "test", clientId: "test-client-id", clientSecret: "test-client-secret" },
      },
    ],
  },
  testSuite: ({ service }) => {
    describe("Posti provider registration", () => {
      it("is registered in the Fulfillment Module as posti_posti", async () => {
        const providers = await service.listFulfillmentProviders()

        expect(providers).toEqual(
          expect.arrayContaining([
            expect.objectContaining({ id: "posti_posti", is_enabled: true }),
          ])
        )
      })
    })
  },
})
