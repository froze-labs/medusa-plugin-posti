import { MedusaError } from "@medusajs/framework/utils"
import PostiFulfillmentProviderService from "../service"

describe("PostiFulfillmentProviderService", () => {
  const service = new PostiFulfillmentProviderService(
    {},
    { environment: "test", clientId: "test-client-id", clientSecret: "test-client-secret" }
  )

  it("validates options before Medusa registers the provider", () => {
    expect(() => PostiFulfillmentProviderService.validateOptions({})).toThrow(
      /Posti plugin: invalid options/
    )
  })

  it("refuses to start with invalid options", () => {
    expect(() => new PostiFulfillmentProviderService({}, {} as any)).toThrow(
      /Posti plugin: invalid options/
    )
  })

  it("has the identifier posti", () => {
    expect(PostiFulfillmentProviderService.identifier).toBe("posti")
  })

  it("offers no fulfillment options yet", async () => {
    await expect(service.getFulfillmentOptions()).resolves.toEqual([])
  })

  it("rejects shipping option data until options are implemented", async () => {
    await expect(service.validateOption({})).resolves.toBe(false)
  })

  it("refuses checkout data until pickup points are implemented", async () => {
    await expect(service.validateFulfillmentData({}, {}, {} as any)).rejects.toMatchObject({
      type: MedusaError.Types.NOT_ALLOWED,
      message: expect.stringContaining("not implemented"),
    })
  })

  it("does not calculate prices yet", async () => {
    await expect(service.canCalculate({} as any)).resolves.toBe(false)
  })

  it("refuses to create fulfillments until booking is implemented", async () => {
    const result = service.createFulfillment({}, [], undefined, {})

    await expect(result).rejects.toBeInstanceOf(MedusaError)
    await expect(result).rejects.toMatchObject({
      type: MedusaError.Types.NOT_ALLOWED,
      message: expect.stringContaining("not implemented"),
    })
  })
})
