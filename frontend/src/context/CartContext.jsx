import { createContext, useContext, useState, useEffect } from "react";

const CartContext = createContext();

// Normalize product ID to string
const normalizeId = (id) => String(id ?? "").trim();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    const stored = localStorage.getItem("cart");
    if (!stored) return [];
    try {
      const parsed = JSON.parse(stored);
      if (!Array.isArray(parsed)) return [];
      return parsed.map((item) => ({
        ...item,
        _id: normalizeId(item._id),
        quantity:
          typeof item.quantity === "number" && item.quantity > 0
            ? item.quantity
            : 1,
        price: item.price != null ? Number(item.price) : 0,
      }));
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product) => {
    const id = normalizeId(product._id);
    setCart((prev) => {
      // Check if product already exists using normalized ID
      const existing = prev.find((item) => normalizeId(item._id) === id);

      if (existing) {
        // Increment quantity for existing product
        return prev.map((item) =>
          normalizeId(item._id) === id
            ? { ...item, quantity: Math.max(1, (item.quantity || 0) + 1) }
            : item
        );
      }

      // Add new product
      return [...prev, { ...product, _id: id, quantity: 1 }];
    });
  };

  const removeFromCart = (_id) => {
    const id = normalizeId(_id);
    setCart((prev) => prev.filter((item) => normalizeId(item._id) !== id));
  };

  const increaseQty = (_id) => {
    const id = normalizeId(_id);
    setCart((prev) =>
      prev.map((item) =>
        normalizeId(item._id) === id
          ? { ...item, quantity: Math.max(1, (item.quantity || 0) + 1) }
          : item
      )
    );
  };

  const decreaseQty = (_id) => {
    const id = normalizeId(_id);
    setCart((prev) =>
      prev.map((item) =>
        normalizeId(item._id) === id && (item.quantity || 1) > 1
          ? { ...item, quantity: (item.quantity || 1) - 1 }
          : item
      )
    );
  };

  const clearCart = () => setCart([]);

  const total = cart.reduce(
    (acc, item) => acc + (Number(item.price) || 0) * (item.quantity || 0),
    0
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        increaseQty,
        decreaseQty,
        clearCart,
        total,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);