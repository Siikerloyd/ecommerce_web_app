import { useCallback, useEffect, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

async function readResponse(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || `Wishlist request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return data;
}

export function useWishlist(userId) {
  const [savedProductIds, setSavedProductIds] = useState([]);
  const [loading, setLoading] = useState(Boolean(userId));

  useEffect(() => {
    let active = true;
    if (!userId) {
      setSavedProductIds([]);
      setLoading(false);
      return () => { active = false; };
    }

    setLoading(true);
    fetch(`${API_BASE_URL}/api/wishlist`, { credentials: "include" })
      .then(readResponse)
      .then((data) => {
        if (!Array.isArray(data.result)) throw new Error("Wishlist response was not in the expected format.");
        if (active) setSavedProductIds(data.result.map((item) => String(item.product_id)));
      })
      .catch((error) => {
        console.error("Could not load wishlist:", error);
      })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, [userId]);

  const toggleProduct = useCallback(async (productId) => {
    if (!userId) return { ok: false, message: "Sign in to save items to your wishlist." };
    const id = String(productId);
    const isSaved = savedProductIds.includes(id);
    try {
      await readResponse(await fetch(
        isSaved ? `${API_BASE_URL}/api/wishlist/${productId}` : `${API_BASE_URL}/api/wishlist`,
        {
          method: isSaved ? "DELETE" : "POST",
          credentials: "include",
          headers: isSaved ? undefined : { "Content-Type": "application/json" },
          body: isSaved ? undefined : JSON.stringify({ product_id: productId }),
        },
      ));
      setSavedProductIds((current) => isSaved
        ? current.filter((savedId) => savedId !== id)
        : current.includes(id) ? current : [...current, id]);
      return { ok: true, isSaved: !isSaved };
    } catch (error) {
      return { ok: false, message: error.message };
    }
  }, [savedProductIds, userId]);

  return { savedProductIds, loading, toggleProduct };
}
