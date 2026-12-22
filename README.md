# EcoBazar · Storefront

A Vue 3 storefront for browsing groceries, choosing product variants and placing orders. You can try the catalog, cart and wishlist locally before setting up a database.

[Storefront](https://github.com/Mansurkhan03/ecobazar-app) · [Commerce API](https://github.com/Mansurkhan03/ecobazar-api) · [Admin dashboard](https://github.com/Mansurkhan03/ecobazar-admin)

## Try the sample store

With Node.js 22 and npm installed, run these commands from the repository root. Leave `VITE_API_URL` unset for this walkthrough.

```sh
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173). Add a product to your cart, save another to the wishlist, then reload. Both lists should survive the refresh. This mode uses six sample products priced in USD. For a containerized start, run `docker compose up dev` instead.

## Connect to a live catalog

1. Start the [Symfony API](https://github.com/Mansurkhan03/ecobazar-api#run-locally). Publish a stocked product through the admin dashboard.
2. Set `VITE_API_URL=http://localhost:8507/api` in `.env.local` for the default local backend. Restart Vite.
3. Sign in to try reviews, checkout and order history. Checkout also needs an enabled delivery method that matches the address.

| Where to start | What to look for |
| --- | --- |
| [Market](src/Market.vue) and [variant picker](src/VariantPicker.vue) | Product discovery and variant selection |
| [API client](src/api.js) | Requests to the commerce backend |
| [Commerce design](docs/commerce-design.md) | Decisions behind the shopping experience |

## Development checks

Run `npm run check` for linting, formatting checks and a production build. For browser tests, run `npx playwright install chromium` once and then `npm test`.

## API configuration

Copy `.env.example` to `.env.local` and set VITE_API_URL to the customer API base before starting Vite or building. The URL becomes public bundle configuration. Allow the storefront origin for credentialed requests on the API. Live guest carts assume an API-managed cookie and server-side merge on login. Live wishlists and checkout assume a signed-in customer. Confirm those policies with the backend. Payment provider, service area, available methods, currency and fees come from API responses.

## Integration contract

These proposed JSON operations need confirmation against the deployed Symfony resources. Paths are relative to VITE_API_URL. Keep credentials, catalog visibility, review moderation, inventory, pricing and order ownership under server control.

- GET /categories returns an array of category names. GET /products accepts q, category, sort (price or default) and page (12 per page) and returns items and total. GET /products/{id} returns one product. Products carry id, name, category, price in minor units, currency, stock, unit, images (ordered URLs), description and approved reviews. POST /products/{id}/reviews accepts rating and comment.
- POST /auth/login takes email and password and returns token. Send it as a bearer token. Registration accepts email and password, recovery accepts email, and reset accepts token and password. Sign out immediately clears this tab's access token, checkout attempt and customer data. POST /auth/logout uses the outgoing bearer token with a four-second timeout. If the API cannot confirm revocation, the token may remain valid on the server until expiry. Guest shopping stays available. Field validation responses carry violations with propertyPath and message.
- GET /me returns name, addresses and order summaries. PATCH /me accepts name. POST /me/addresses and PUT /me/addresses/{id} accept address text. DELETE removes an address. GET /wishlist returns products. PUT or DELETE /wishlist/{productId} sets membership.
- GET /cart and successful PUT /cart/items/{productId} return the current cart, including product, variantId and quantity per line. PUT sets quantity (zero removes), with optional variantId and expectedQuantity. The storefront sends the last confirmed quantity for the selected variant (zero for an absent line). A mismatch returns 409 without changing the cart. Deploy the updated API before the storefront.
- POST /checkout/quote accepts address and selected delivery and payment IDs. Return eligible deliveries and payments as id/name pairs, selected IDs, item and fee lines with label and amount, total, currency and a quote id. Checkout renders quote.items, subtotal, discountAmount, shippingFee and total from one response. POST /orders sends quoteId, expectedTotal and the applied promoCode with an Idempotency-Key. HTTP 409 PRICE_CHANGED replaces the receipt with the returned quote, preserves billing inputs and requires another click. Deploy the updated quote API before the storefront. Retries with the original key and quote must recover the same order. Return id and optionally the provider's HTTPS paymentUrl. Configure the provider return address to open /orders/{id}.
- Buyurtmalarim at `/account/orders` uses GET /orders?page=1&limit=10. Pages list only the signed-in customer’s orders, newest first. Placement and shipment emails link to `/orders/{id}` and preserve the destination through login.
- GET /orders/{id} returns number, reference, trackingUrl, status, paymentStatus, immutable items (name, quantity and amount), deliveryFee, address, total and currency. Pending payment is checked again while the order page is open. GET /content/{slug} supplies the published title and plain-text body for contact, FAQ, privacy, delivery and returns.

## Cart synchronization

One queue orders the initial cart load, edits, guest login merge and checkout. Each add or stepper click records a relative change for its selected variant. Only the operation at the head of the queue computes a quantity. Typing a quantity and removing an item are explicit replacements. Wishlist updates run separately.

After a 409 the storefront reads the latest cart and retries relative changes up to twice. It leaves conflicting absolute edits and removals for review, even when a different write disclosed the change while the edit was queued. A queued replacement accounts only for successful earlier edits to that variant in the same tab. If a response is lost, the storefront reloads the cart without replaying a potentially committed write. If the refresh fails, the last visible cart stays in place and a successful load is required before the next edit. The API arbitrates writes across tabs. An idle tab sees changes on refresh or its next write.

## Verification and release

Run npm run check and npm test (install Chromium with npx playwright install chromium or set CHROME_BIN). Build with npm run build or docker compose --profile build run --rm generate. Serve dist over HTTPS. Hash routes support direct product and receipt links on static hosting. Keep the previous dist and its matching API configuration for rollback.

On staging use the real API and provider test environment. Exercise registration and recovery, account isolation after logout, review moderation, a changed delivery fee, an interrupted order response and delayed payment confirmation. Check that each retry yields one order and the receipt retains its original details. Promote the tested build against a compatible API and restore the previous build if smoke checks fail.

The storefront follows the fourth Shopery homepage (Figma frame 500:1101), including its Best Deal section (521:988). Static design assets and Poppins are served locally. Set VITE_DEAL_END to an ISO timestamp with timezone to display a countdown for an active promotion. Live catalog images, prices, and availability come from the API.

Shared project requirements and implementation plans are preserved in the ecobazar-api repository under docs/project/ and plans/. Copy .env.example to .env.local for local public configuration.

Payme appears for eligible UZS quotes. The API supplies the redirect, and test mode offers an explicit Pay now link. Tracking always reloads the server order, including on return from Payme. Keep merchant keys on the server.

Open an order to track the parcel and request a return after delivery. Select items, quantities and reasons. The storefront sends a unique Idempotency-Key with POST /orders/{id}/returns. If confirmation is interrupted, use Retry return in the same form to check the original result safely. Changing the selection, quantity or reason, or cancelling and starting again, starts a new request. Items with an open request stay unavailable until the request is rejected or processed. Return and refund statuses refresh automatically on delivered orders or via Refresh status.

## Clean links and discovery

Serve the app at the origin root. Product links use /product/{id}. Readable /product/{id}-name aliases and old hash bookmarks resolve to that route. The browser renders metadata and variant offers after loading the product. Crawlers without JavaScript see only the initial HTML.

Set VITE_STOREFRONT_URL to the API's STOREFRONT_URL (the public shop origin) and VITE_API_URL to the absolute public API base ending in /api before building. Netlify builds may use URL for the robots origin. Deploy dist including the generated robots.txt and _redirects. The sitemap proxy must run before the SPA fallback. If the API base is relative, route /api separately on the host and set VITE_API_ORIGIN for the local sitemap proxy. For Vite preview, supply the same environment as the build. The unconfigured robots template is for localhost only.

For self-hosting, use deploy/Caddyfile with STOREFRONT_HOST and API_HOST or include deploy/nginx.conf in the storefront HTTPS server after replacing its example API hostname. These templates assume a separate API origin. Keep existing API and admin hosts separate. Check /robots.txt, /sitemap.xml and a direct /product/{id} reload after deployment.

Buyurtmalarim renders each order summary’s items array with quantity, product name and the purchased variantLabel when available. Older summaries without items still display the order header and item count.
