# Storefront TypeScript migration

The strict path starts with the HTTP transport and session in `src/shared/api.ts` and
`src/api.ts`. Cart edits, login and checkout share the generic `withCart` queue.
Session changes abort pending requests. The cart and wishlist sync together.
Order tracking consumes `getOrder`, separates retry timing from Vue state, and
passes the detail to the return form. Missing order data and nullable payment
links are handled separately.

## Remaining JavaScript by dependency

Paths are relative to `src`. Migrate each row from left to right, then check its consumers.

| Area | Modules | Vue scripts |
| --- | --- | --- |
| Store defaults and formatting | shared/format/money.js, features/settings/api.js, features/settings/useStoreSettings.js | layouts/StoreHeader.vue, layouts/StoreFooter.vue, layouts/StoreLayout.vue |
| Product selection | features/catalog/useVariants.js | features/catalog/ProductCard.vue, features/catalog/CatalogGrid.vue, features/catalog/ProductFilters.vue, features/catalog/CatalogPage.vue, features/catalog/ProductPage.vue, features/wishlist/WishlistPage.vue |
| Pricing and order placement | features/checkout/useDeliveryZones.js, features/checkout/useOrderAttempt.js | features/checkout/BillingForm.vue, features/checkout/DeliveryZoneSelector.vue, features/checkout/DeliveryMethods.vue, features/checkout/PaymentMethods.vue, features/checkout/PromoCode.vue, features/checkout/CheckoutPage.vue |
| Demo and home | demo/products.js, demo/settings.js | demo/HomeIntro.vue, demo/HomeOffers.vue, demo/HomeStories.vue, features/home/HomePage.vue |
| Navigation and metadata | shared/seo/meta.js, router/legacy.js, router/guards.js, router/routes.js, router/index.js, main.js | features/account/AccountPage.vue, features/content/ContentPage.vue, App.vue |

## Verification

Run `npm run typecheck` for each group. The compiler includes
`tests/types/contracts.ts`. Removing either expected-error directive should
produce TS2339 for `qty` or `paymentState`. If either access becomes legal,
the unused directive fails the check. These checks cover TypeScript declarations.
Keep runtime checks for missing cart confirmations and incomplete orders.

Run `npm run check` and `npm test` before committing. JavaScript stays enabled
during migration. The remaining 14 modules and 22 Vue scripts are outside strict
coverage until converted.

## Generated API declarations

Use the parent recursive checkout with Node 22. Run
`npm ci --prefix ../api/tools/openapi --ignore-scripts` from this client,
then `npm run api:generate` and `npm run api:check`. Commit generated/shop.d.ts.
Edit the shared OpenAPI source in `../api/docs/responses.yml` and keep local
form drafts and error wrappers separate from response types.
