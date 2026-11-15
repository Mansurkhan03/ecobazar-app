# Shopery commerce screens

Source: the local Shopery export, Website page. The archive contains a Kiwi schema and a Zstandard-compressed node-change stream in canvas.fig. Parent GUIDs connect frames to their child layers. Coordinates below are desktop pixels relative to each page.

| Frame | Canvas | Main components |
| --- | --- | --- |
| 07_Shop 1 | 1920 × 3233 | Catalog begins at (300, 347). A 312 px filter rail and 24 px gutter leave 984 px for three 312 × 407 product cards per row. Sort and result count sit above the cards. |
| 14_Wishlist | 1920 × 1541 | Centered 32 px title above a 1320 px table at (300, 425). Rows have 24 px side padding, 100 px product thumbnails, price, a stock badge, add-to-cart action and remove control. |
| 15_Shopping_Cart | 1920 × 1522 | The cart begins at (300, 425) and spans 872 px. The 424 px totals panel starts at x=1196. Product, price, quantity and subtotal align in columns. |
| 16_Checkout | 1920 × 1663 | Billing and summary begin at y=347. The billing form is 872 px wide. Three 280 px fields fit across with 16 px gaps. The summary has 24 px padding, a 376 px inner width and radio payment choices. |

The frames share a 195 px navigation region and a 120 px breadcrumb. Text and dividers use #1A1A1A, #4D4D4D, #808080 and #E5E5E5 on white. Green and orange accents include #20B526 and #FF8A00. The Shop promotion uses embedded image 154c85c53d54660eca3e745cd9fac8f36a28d4b3.

The implementation derives row counts, prices, stock and payment options from store data. Delivery fees and final totals appear after the API quotes the address. Narrow screens stack the summary under the form and turn table rows into wrapping product entries.
