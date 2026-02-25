import { createContext, useContext, useEffect, useState } from "react";

const WishlistContext = createContext();

const normalizeId = (id) => String(id ?? "").trim();

export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState(() => {
    try {
      const raw = localStorage.getItem("wishlist");
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.map((p) => ({ ...p, _id: normalizeId(p._id) }));
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  const addToWishlist = (product) => {
    const id = normalizeId(product._id);
    setWishlist((prev) => {
      if (prev.find((p) => normalizeId(p._id) === id)) return prev;
      return [...prev, { ...product, _id: id }];
    });
  };

  const removeFromWishlist = (_id) => {
    const id = normalizeId(_id);
    setWishlist((prev) => prev.filter((p) => normalizeId(p._id) !== id));
  };

  const toggleWishlist = (product) => {
    const id = normalizeId(product._id);
    const exists = wishlist.find((p) => normalizeId(p._id) === id);
    if (exists) removeFromWishlist(id);
    else addToWishlist(product);
  };

  return (
    <WishlistContext.Provider value={{ wishlist, addToWishlist, removeFromWishlist, toggleWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
