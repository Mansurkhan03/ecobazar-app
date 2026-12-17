import { watch } from "vue";

const origin = import.meta.env.VITE_STOREFRONT_URL || location.origin;
const description = document.querySelector('meta[name="description"]');
const fallback = description.content;
const names = {
  "/": "Fresh market",
  "/shop": "Shop",
  "/cart": "Shopping cart",
  "/checkout": "Checkout",
  "/wishlist": "Wishlist",
  "/account": "My account",
  "/account/orders": "Buyurtmalarim",
  "/login": "Sign in",
  "/register": "Create account",
  "/recover": "Recover password",
  "/reset": "Reset password",
};

function absolute(path) {
  const url = new URL(path, origin);
  return url.href;
}

function render(title, summary, url, product) {
  document.title = title + " — Ecobazar";
  description.content = summary;
  document.querySelector('link[rel="canonical"]').href = url;
  const image = product?.images?.[0] ? absolute(product.images[0]) : "";
  for (const [key, value] of Object.entries({
    title: document.title,
    description: summary,
    url,
    type: product ? "product" : "website",
    image: image || absolute("/shopery/46f4f.svg"),
  })) {
    document.querySelector('meta[property="og:' + key + '"]').content = value;
  }
  document.getElementById("product-schema")?.remove();
  if (!product) return;
  const script = document.createElement("script");
  script.id = "product-schema";
  script.type = "application/ld+json";
  script.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: summary,
    image: image || undefined,
    sku: product.sku,
    category: product.category,
    offers: offers(product, url),
  }).replaceAll("<", "\\u003c");
  document.head.append(script);
}

function offers(product, url) {
  const currency = product.currency;
  const places = new Intl.NumberFormat("en", {
    style: "currency",
    currency,
  }).resolvedOptions().maximumFractionDigits;
  const variants = product.variants?.filter((v) => v.isActive !== false) ?? [
    { ...product, stockQuantity: product.stock },
  ];
  const list = variants.map((v) => {
    const digits = String(v.price).padStart(places + 1, "0");
    return {
      "@type": "Offer",
      url,
      sku: v.sku,
      priceCurrency: currency,
      price: places
        ? digits.slice(0, -places) + "." + digits.slice(-places)
        : digits,
      availability:
        "https://schema.org/" +
        (v.stockQuantity > 0 ? "InStock" : "OutOfStock"),
    };
  });
  return list.length > 1 ? list : list[0];
}

export function setRouteMeta(route) {
  const { path, query } = route;
  const category =
    path === "/shop" && typeof query.category === "string"
      ? query.category
      : "";
  const encoded = encodeURIComponent(category).replace(
    /[!'()*]/g,
    (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase(),
  );
  const canonical = path + (category ? "?category=" + encoded : "");
  const title =
    category ||
    names[path] ||
    route.params.slug ||
    (path.startsWith("/orders/") ? "Order details" : "Product details");
  render(
    title,
    category ? "Shop " + category + " at Ecobazar." : fallback,
    absolute(canonical),
  );
  document.querySelector('meta[name="robots"]').content =
    ["/", "/shop"].includes(path) || path.startsWith("/info/")
      ? "index,follow"
      : "noindex,follow";
}

export function useProductMeta(detail) {
  watch(detail, (p) => {
    if (!p) return;
    render(
      p.name,
      p.description || p.name,
      absolute("/product/" + encodeURIComponent(p.id)),
      p,
    );
    document.querySelector('meta[name="robots"]').content =
      p.variants?.length === 0 ? "noindex,follow" : "index,follow";
  });
}
