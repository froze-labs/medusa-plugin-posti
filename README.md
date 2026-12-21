# @froze-labs/medusa-plugin-posti

Posti fulfillment plugin for Medusa.

> **Unofficial.** This plugin is not made, endorsed or supported by Posti. "Posti" is used only
> to describe which carrier the plugin works with.

The plugin talks directly to Posti's own APIs: OmaPosti Pro API v2 for booking shipments and
labels, and Posti API (version 2026-04) for pickup-point search. Posti SmartShip and OmaPosti Pro
API v1 are not supported.

## Features

✅ Available · 🚧 Next up · ⏳ Planned · ❓ Not documented by Posti

### Shipping services

Booking any of these needs OmaPosti Pro API v2, which the plugin does not support yet. Which
services you can book depends on your Posti contract; some need a separate logistics or freight
contract. Service codes and routes are from Posti's
[service matrix](https://www.posti.fi/en/servicematrix); the API takes them with a `PO` prefix
(e.g. `PO2103`).

| Shipping service | Code | Delivers to | Status |
| --- | --- | --- | --- |
| Postipaketti, with pickup-point search | 2103 | A pickup point in Finland, Åland, Estonia, Latvia or Lithuania | ⏳ |
| Kotipaketti | 2104 | An address in Finland, Åland, Estonia, Latvia or Lithuania | ⏳ |
| Pikkupaketti ovelle | 2461 | The door, in Finland or Åland | ⏳ |
| Express-Paketti | 2102 | An address in Finland, Åland, Estonia, Latvia or Lithuania | ⏳ |
| Express-Paketti Aamuksi, Express-Paketti Samana Päivänä | 2101, 2124 | An address in Finland or Åland | ⏳ |
| Express-Rahti, also Aamuksi, Samana Päivänä and Illaksi 21 | 2144, 2143, 2142, 2145, 2155 | An address in Finland or Åland | ⏳ |
| Posti Rahti | 2004 | An address in Finland or Åland | ⏳ |
| PickUp Parcel, with pickup-point search | 2351 | A pickup point in Sweden or Denmark | ⏳ |
| Home Parcel | 2352 | An address in Sweden or Denmark | ⏳ |
| Parcel Connect | 2711 | A pickup point in 17 EU countries, the Baltics included | ⏳ |
| Express Business Day Parcel | 2317 | An address in 26 European countries | ⏳ |
| Priority | 2015 | Worldwide | ⏳ |
| EMS | 2017 | Worldwide | ⏳ |
| Return parcels: Palautus, Customer Return, Parcel Connect Return | 2108, 2358, 2718 | Back to you | ⏳ |

Letters, pallet and bulk services, meal delivery and regional contract transport are not planned.

### Features

| Feature | Status |
| --- | --- |
| Configuration checked at startup, with readable errors | ✅ |
| Posti shipping services at the storefront checkout | 🚧 |
| Pickup-point search for the storefront checkout, by address or postal code | 🚧 |
| Pickup-point filters (parcel lockers, outdoor lockers, ...) | 🚧 |
| Chosen pickup point checked at checkout and saved on the order | 🚧 |
| Pickup point shown on the order in the Medusa admin | 🚧 |
| Shipment booking from the Medusa admin | ⏳ |
| Tracking link in the Medusa admin | ⏳ |
| Tracking link in the customer's email | ⏳ |
| Labels as PDF or ZPL: A5, or thermal labels from 100 × 150 mm to 107 × 251 mm | ⏳ |
| Labels for many orders at once | ⏳ |
| Return shipment booked together with the shipment, with its own label | ⏳ |
| Return shipments booked separately | ⏳ |
| Multi-parcel shipments | ⏳ |
| Supplementary services | ⏳ |
| Cash on delivery (Postiennakko) | ⏳ |
| LQ and VAK (dangerous goods) shipments | ⏳ |
| Customs documents for shipments outside the EU (CN22 or CN23, pro forma or commercial invoice) | ⏳ |
| Advance notice to the recipient | ⏳ |
| Arrival notice to the recipient | ⏳ |
| Pickup ordering: Posti collects the parcels from you | ⏳ |
| Delivery time estimates at the storefront checkout | ⏳ |
| Parcel tracking: orders marked delivered automatically | ❓ No tracking API in Posti's developer portal |
| Cancelling a booked shipment | ❓ |
| Shipping prices calculated by Posti | ❓ |

## Requirements

- Medusa 2.20 or later
- Node.js 20.19+ or 22.12+ (Medusa 2.23 itself needs Node 22.22+)
- A Posti business contract with a logistics contract number (a Transport ID for freight).
- OmaPosti Pro API v2 credentials (a client ID and client secret):
  1. Your organisation's main user gives you the **API Manager** role in OmaPosti Pro, with your
     contract numbers. This lets you log in to Posti's developer portal.
  2. In the developer portal, create an application account user with the API role
     **`shippingapi`**, and assign it the contract numbers you will ship with. Shipments can only
     be booked for contract numbers assigned to it.
  3. Copy the client secret straight away: the portal shows it only once.

  API keys created in the OmaPosti Pro UI are for API v1 and do not work.
- For pickup-point search (coming next): access to Posti API 2026-04, which is a separate API role
  in the developer portal. How the plugin takes these credentials is not settled yet.

## Installation

```bash
npm install @froze-labs/medusa-plugin-posti
```

Add the plugin and register its provider with the Fulfillment Module in `medusa-config.ts`. Give
both the same options: the plugin's API routes and jobs read one copy, the fulfillment provider
the other.

```ts
module.exports = defineConfig({
  // ...
  plugins: [
    {
      resolve: "@froze-labs/medusa-plugin-posti",
      options: {
        environment: process.env.POSTI_ENVIRONMENT, // "test" or "production"
        clientId: process.env.POSTI_CLIENT_ID,
        clientSecret: process.env.POSTI_CLIENT_SECRET,
      },
    },
  ],
  modules: [
    {
      resolve: "@medusajs/medusa/fulfillment",
      options: {
        providers: [
          // Keep Medusa's default manual provider if you use it.
          {
            resolve: "@medusajs/medusa/fulfillment-manual",
            id: "manual",
          },
          {
            resolve: "@froze-labs/medusa-plugin-posti/providers/posti",
            id: "posti",
            options: {
              environment: process.env.POSTI_ENVIRONMENT, // "test" or "production"
              clientId: process.env.POSTI_CLIENT_ID,
              clientSecret: process.env.POSTI_CLIENT_SECRET,
            },
          },
        ],
      },
    },
  ],
})
```

Medusa stores the provider as `posti_posti` (`<identifier>_<id>`). Enable it for a stock
location in the Medusa admin before creating shipping options with it.

## Configuration

| Option | Required | Description |
| --- | --- | --- |
| `environment` | Yes | `"test"` or `"production"`: which Posti servers to use. There is no default, so live parcels are never booked by accident. |
| `clientId` | Yes | Client ID of your developer-portal application account user (API role `shippingapi`). |
| `clientSecret` | Yes | Client secret of the same application account user. |

Posti's test environment for OmaPosti Pro API v2 is available on request: order test credentials
through the support form in Posti's developer portal ("Registration to sandbox"). Posti's
pickup-point search has no test environment, so the plugin will use production for it in both
environments.

More options (contract number, sender address, label format) will be added with shipment booking.

Medusa refuses to start if the options are invalid, with a message naming each problem, such as
`Posti plugin: invalid options: environment: required`. Messages never include option values,
so credentials do not end up in logs. Unknown options are rejected, so typos are caught.

## Local development

```bash
npm install
npm run build   # compile to .medusa/server
npm run lint
```

To try the plugin in your own Medusa app, publish it to the local
[yalc](https://github.com/wclr/yalc) store and add it to the app:

```bash
# in this repository
npx medusa plugin:publish
npm run dev     # medusa plugin:develop: rebuilds and republishes on change

# in your Medusa app
npx medusa plugin:add @froze-labs/medusa-plugin-posti
```

Then register the provider in the app's `medusa-config.ts` as shown above.

### Tests

```bash
npm run typecheck          # TypeScript, including tests
npm run test:unit
npm run build              # the checks below use the built package
npm run check:exports      # the provider path merchants use resolves
npm run test:integration   # needs a running Postgres
```

The integration tests create and drop a database named `medusa-plugin-posti-integration`.
Connection settings default to `.env.test` (`DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`);
exported variables override them.

### Releases

Versions and changelogs are managed with [Changesets](https://github.com/changesets/changesets).
Add a changeset with `npx changeset` in any pull request that changes the published package.

## Repository layout

| Path | Contents |
| --- | --- |
| `src/providers/posti` | The fulfillment provider (`identifier: "posti"`) |
| `src/lib` | Shared code, such as plugin option validation |
| `src/api` | Store and admin API routes (planned: pickup points) |
| `src/jobs` | Scheduled jobs (planned: pickup-point sync) |
| `src/workflows` | Workflows exported by the plugin |
| `src/admin` | Admin widgets and pages |
| `src/modules`, `src/links`, `src/subscribers` | Data models, module links, event subscribers |
| `integration-tests` | Tests that run the Fulfillment Module against Postgres |

## Support

This plugin is made and maintained by [Froze](https://froze.fi). Feel free to ask for help,
report a bug or suggest a new feature: email support@froze.fi or
[open an issue](https://github.com/froze-labs/medusa-plugin-posti/issues).

## License

MIT © Froze Oy
