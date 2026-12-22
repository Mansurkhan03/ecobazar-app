import { state, api, sessionSignal } from "../../api";
import { demo } from "../../shared/api";
export async function loadWishlist() {
  const token = state.token;
  const wishlist = token ? await api("/wishlist") : [];
  if (token === state.token) state.wishlist = wishlist;
}
export async function toggleWishlist(p) {
  if (state.wishlistBusy) return;
  const signal = sessionSignal();
  state.wishlistBusy = true;
  try {
    const included = state.wishlist.some((x) => x.id === p.id);
    if (!demo) {
      await api(
        "/wishlist/" + encodeURIComponent(p.id),
        included ? "DELETE" : "PUT",
      );
      await loadWishlist();
    } else {
      state.wishlist = included
        ? state.wishlist.filter((x) => x.id !== p.id)
        : [...state.wishlist, p];
      localStorage.setItem("demo-wishlist", JSON.stringify(state.wishlist));
    }
    if (!signal.aborted)
      state.notice = included ? "Removed from wishlist." : "Saved to wishlist.";
  } catch (e) {
    if (!signal.aborted) state.notice = e.message;
  } finally {
    if (!signal.aborted) state.wishlistBusy = false;
  }
}
