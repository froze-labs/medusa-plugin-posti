import { ModuleProvider, Modules } from "@medusajs/framework/utils"
import PostiFulfillmentProviderService from "./service"

export default ModuleProvider(Modules.FULFILLMENT, {
  services: [PostiFulfillmentProviderService],
})
