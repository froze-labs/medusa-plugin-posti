# @froze-labs/medusa-plugin-posti

Posti fulfillment plugin for [Medusa](https://medusajs.com) 2.

> **Unofficial.** This plugin is not made, endorsed or supported by Posti. "Posti" is used only
> to describe which carrier the plugin works with.

The plugin talks directly to Posti's own APIs, using an OmaPosti Pro account. Posti SmartShip
is not supported.

## Features

✅ Available · 🚧 Next up · ⏳ Planned

### Shipping services

Booking any of these needs Posti's shipment booking API, which the plugin does not support yet.

| Shipping service | Status |
| --- | --- |
| Postipaketti, with pickup-point search | ⏳ |
| Kotipaketti | ⏳ |
| Pikkupaketti and Pikkupaketti ovelle | ⏳ |
| Express | ⏳ |
| Express-rahti | ⏳ |
| Rahti | ⏳ |
| Parcel Connect | ⏳ |
| Parcel Connect Baltics | ⏳ |
| Postipaketti Baltiaan | ⏳ |
| PickUp Parcel | ⏳ |
| Home Parcel | ⏳ |
| Priority Parcel | ⏳ |
| EMS | ⏳ |
| Express Business Day parcel | ⏳ |

### Features

| Feature | Status |
| --- | --- |
| Configuration checked at startup, with readable errors | ✅ |
| Posti shipping services at the storefront checkout | 🚧 |
| Pickup-point search for the storefront checkout, by address or postal code | 🚧 |
| Pickup-point filters (parcel lockers, outdoor lockers, ...) | 🚧 |
| Chosen pickup point checked at checkout and saved on the order | 🚧 |
| Pickup point shown on the order in the Medusa admin | 🚧 |
| Parcel tracking: orders marked delivered automatically | 🚧 |
| Tracking link in the Medusa admin | 🚧 |
| Tracking link in the customer's email | 🚧 |
| Shipment booking from the Medusa admin | ⏳ |
| Labels as PDF (A5 on A4 paper, or thermal labels) | ⏳ |
| Labels for many orders at once | ⏳ |
| Return slip printed with the label | ⏳ |
| Multi-parcel shipments | ⏳ |
| Supplementary services | ⏳ |
| Cash on delivery (Postiennakko) | ⏳ |
| LQ and VAK (dangerous goods) shipments | ⏳ |
| Customs documents for shipments outside the EU (CN23 and commercial invoice) | ⏳ |
| Advance notice to the recipient | ⏳ |
| Arrival notice to the recipient | ⏳ |

## Requirements

- Medusa 2.20 or later
- Node.js 20.19+ or 22.12+ (Medusa 2.23 itself needs Node 22.22+)
- A Posti business contract and an OmaPosti Pro API key. The account's main user creates API
  keys in OmaPosti Pro.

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
        apiKey: process.env.POSTI_API_KEY,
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
              apiKey: process.env.POSTI_API_KEY,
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
| `apiKey` | Yes | Your OmaPosti Pro API key. |

The credential options may still change before the first release, once they have been checked
against Posti's current API access.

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
| `src/jobs` | Scheduled jobs (planned: tracking) |
| `src/workflows` | Workflows exported by the plugin |
| `src/admin` | Admin widgets and pages |
| `src/modules`, `src/links`, `src/subscribers` | Data models, module links, event subscribers |
| `integration-tests` | Tests that run the Fulfillment Module against Postgres |

## Support

This plugin is made and maintained by [Froze Oy](https://froze.fi). Feel free to ask for help,
report a bug or suggest a new feature: email support@froze.fi or
[open an issue](https://github.com/froze-labs/medusa-plugin-posti/issues).

## License

[MIT](LICENSE) © Froze Oy
