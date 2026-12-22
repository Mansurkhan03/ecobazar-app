export function migrateLegacyLink() {
  if (location.pathname === "/" && /^#\/(?![\\/])/.test(location.hash)) {
    const legacy = new URL(location.hash.slice(1), location.origin);
    if (legacy.pathname === "/reset" && legacy.searchParams.has("token")) {
      legacy.hash = legacy.search.slice(1);
      legacy.search = "";
    }
    if (legacy.origin === location.origin)
      history.replaceState(history.state, "", legacy.href);
  }
}
