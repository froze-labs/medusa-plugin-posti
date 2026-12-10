import {
  AbstractFulfillmentProviderService,
  MedusaError,
} from "@medusajs/framework/utils"
import { parsePostiOptions, type PostiOptions } from "../../lib/options"
import type {
  CreateFulfillmentResult,
  CreateShippingOptionDTO,
  FulfillmentDTO,
  FulfillmentItemDTO,
  FulfillmentOption,
  FulfillmentOrderDTO,
  Logger,
  ValidateFulfillmentDataContext,
} from "@medusajs/framework/types"

type InjectedDependencies = {
  logger?: Logger
}

export type PostiProviderOptions = PostiOptions

/**
 * Placeholder Posti fulfillment provider. It registers with Medusa but does not
 * talk to Posti yet: it offers no options, rejects shipping options and checkout data,
 * and refuses to book or cancel shipments.
 */
class PostiFulfillmentProviderService extends AbstractFulfillmentProviderService {
  static identifier = "posti"

  /**
   * Called by Medusa's provider loader at startup, before the provider is registered, so invalid
   * options stop Medusa from starting instead of failing on first use.
   */
  static validateOptions(options: Record<string, unknown>): void {
    parsePostiOptions(options)
  }

  protected readonly options_: PostiProviderOptions

  constructor(_container: InjectedDependencies, options: PostiProviderOptions) {
    super()
    // Fails Medusa's startup with a readable message when the options are wrong.
    this.options_ = parsePostiOptions(options)
  }

  async getFulfillmentOptions(): Promise<FulfillmentOption[]> {
    return []
  }

  // No Posti products exist yet, so no shipping option can be valid.
  async validateOption(_data: Record<string, unknown>): Promise<boolean> {
    return false
  }

  async validateFulfillmentData(
    _optionData: Record<string, unknown>,
    _data: Record<string, unknown>,
    _context: ValidateFulfillmentDataContext
  ): Promise<Record<string, unknown>> {
    throw notImplemented("validateFulfillmentData")
  }

  async canCalculate(_data: CreateShippingOptionDTO): Promise<boolean> {
    return false
  }

  async createFulfillment(
    _data: Record<string, unknown>,
    _items: Partial<Omit<FulfillmentItemDTO, "fulfillment">>[],
    _order: Partial<FulfillmentOrderDTO> | undefined,
    _fulfillment: Partial<Omit<FulfillmentDTO, "provider_id" | "data" | "items">>
  ): Promise<CreateFulfillmentResult> {
    throw notImplemented("createFulfillment")
  }

  async cancelFulfillment(_data: Record<string, unknown>): Promise<Record<string, unknown>> {
    throw notImplemented("cancelFulfillment")
  }

  async createReturnFulfillment(
    _fulfillment: Record<string, unknown>
  ): Promise<CreateFulfillmentResult> {
    throw notImplemented("createReturnFulfillment")
  }

  async getFulfillmentDocuments(_data: Record<string, unknown>): Promise<never[]> {
    throw notImplemented("getFulfillmentDocuments")
  }

  async getReturnDocuments(_data: Record<string, unknown>): Promise<never[]> {
    throw notImplemented("getReturnDocuments")
  }

  async getShipmentDocuments(_data: Record<string, unknown>): Promise<never[]> {
    throw notImplemented("getShipmentDocuments")
  }

  async retrieveDocuments(
    _fulfillmentData: Record<string, unknown>,
    _documentType: string
  ): Promise<void> {
    throw notImplemented("retrieveDocuments")
  }
}

function notImplemented(method: string): MedusaError {
  return new MedusaError(
    MedusaError.Types.NOT_ALLOWED,
    `Posti provider: ${method} not implemented yet`
  )
}

export default PostiFulfillmentProviderService
