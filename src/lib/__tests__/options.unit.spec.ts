import { MedusaError } from "@medusajs/framework/utils"
import { parsePostiOptions } from "../options"

const valid = {
  environment: "test",
  clientId: "test-client-id",
  clientSecret: "test-client-secret",
}

function parseError(input: unknown): MedusaError {
  try {
    parsePostiOptions(input)
  } catch (error) {
    return error as MedusaError
  }
  throw new Error("expected parsePostiOptions to throw")
}

describe("parsePostiOptions", () => {
  it("accepts the minimal options", () => {
    expect(parsePostiOptions(valid)).toEqual(valid)
  })

  it("accepts the production environment", () => {
    expect(parsePostiOptions({ ...valid, environment: "production" }).environment).toBe(
      "production"
    )
  })

  it("trims whitespace around the credentials", () => {
    const options = parsePostiOptions({
      ...valid,
      clientId: "  test-client-id\n",
      clientSecret: " test-client-secret ",
    })
    expect(options.clientId).toBe("test-client-id")
    expect(options.clientSecret).toBe("test-client-secret")
  })

  it("rejects missing options as invalid data", () => {
    const error = parseError(undefined)
    expect(error).toBeInstanceOf(MedusaError)
    expect(error.type).toBe(MedusaError.Types.INVALID_DATA)
  })

  it("names each missing credential", () => {
    const message = parseError({ environment: "test" }).message
    expect(message).toContain("clientId: required")
    expect(message).toContain("clientSecret: required")
  })

  it("rejects the OmaPosti Pro v1 API key option", () => {
    expect(parseError({ ...valid, apiKey: "v1-key" }).message).toContain(
      "apiKey: unknown option"
    )
  })

  it("rejects a blank client secret", () => {
    expect(parseError({ ...valid, clientSecret: "   " }).message).toContain(
      "clientSecret: must not be empty"
    )
  })

  it("reports a client ID of the wrong type without revealing it", () => {
    const message = parseError({ ...valid, clientId: 987654321 }).message
    expect(message).toContain("clientId: must be a string")
    expect(message).not.toContain("required")
    expect(message).not.toContain("987654321")
  })

  it("names a missing environment", () => {
    expect(parseError({ clientId: "test-client-id", clientSecret: "test-client-secret" }).message).toContain("environment: required")
  })

  it("rejects an unknown environment", () => {
    expect(parseError({ ...valid, environment: "staging" }).message).toContain(
      'environment: must be one of "test", "production"'
    )
  })

  it("rejects unknown keys so typos are caught", () => {
    expect(parseError({ ...valid, clientSecert: "x" }).message).toContain(
      "clientSecert: unknown option"
    )
  })

  it("rejects options this plugin does not have", () => {
    const message = parseError({
      ...valid,
      customerNumber: "1234567",
      tracking: { username: "shop-user", password: "s3cret" },
    }).message
    expect(message).toContain("customerNumber: unknown option")
    expect(message).toContain("tracking: unknown option")
    expect(message).not.toContain("s3cret")
  })

  it("never includes the credentials in error messages", () => {
    const message = parseError({
      ...valid,
      clientId: "id-xyz",
      clientSecret: "secret-xyz",
      environment: "live",
    }).message
    expect(message).toContain("environment")
    expect(message).not.toContain("id-xyz")
    expect(message).not.toContain("secret-xyz")
  })

  it("asks for an object when the options are not one", () => {
    expect(parseError("test-client-secret").message).toContain("options: must be an object")
  })

  it("starts error messages with the plugin name", () => {
    expect(parseError({}).message).toMatch(/^Posti plugin: invalid options/)
  })
})
