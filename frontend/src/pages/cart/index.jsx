import { Link, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient, useQueries } from "@tanstack/react-query";
import { useState, useEffect, useRef } from "react";
import api from "@/api/api";
import { resolveImagePath } from "@/utils/imageResolver";

const TOKEN_KEY = import.meta.env.VITE_TOKEN_KEY || "access_token";

async function fetchCart() {
  // Backend returns { items: [...] }
  const res = await api.get("/cart/");
  console.log("Cart API response:", res.data);
  return res.data.items || [];
}

async function removeCartItem(productId) {
  const { data } = await api.delete("/cart/remove", {
    data: { product_id: productId },
  });
  return data;
}

// Note: backend does not support PUT /cart/update — handled in-place below

export default function Cart() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [loadingRemove, setLoadingRemove] = useState(new Set());
  const [loadingUpdate, setLoadingUpdate] = useState(new Set());

  const token = localStorage.getItem("access_token");

  const { data: cartData, isLoading, error } = useQuery({
    queryKey: ["cart"],
    queryFn: fetchCart,
    retry: false,
    enabled: !!token,
  });

  // Normalize data shape: backend may return [] or { items: [...] }
  const cartItems = Array.isArray(cartData) ? cartData : (cartData?.items || []);

  // Fetch product details for each cart item
  const productQueries = useQueries({
    queries: (cartItems || []).map((item) => ({
      queryKey: ["product", item.product_id],
      queryFn: () => api.get(`/products/${item.product_id}/`).then((r) => r.data),
      enabled: !!item.product_id,
    })),
  });

  const mergedCart = (cartItems || []).map((item, idx) => ({
    ...item,
    product: productQueries[idx]?.data,
  }));

  // Remove products that return 404 (product was deleted on backend reseed)
  const removedMissingRef = useRef(new Set());
  useEffect(() => {
    if (!Array.isArray(productQueries) || productQueries.length === 0) return;

    productQueries.forEach((q, idx) => {
      const err = q?.error;
      if (err && err.response?.status === 404) {
        const pid = cartItems?.[idx]?.product_id;
        if (!pid) return;
        if (removedMissingRef.current.has(pid)) return; // already removed
        removedMissingRef.current.add(pid);

        (async () => {
          try {
            await api.delete("/cart/remove", { data: { product_id: pid } });
            queryClient.invalidateQueries({ queryKey: ["cart"] });
          } catch (e) {
            console.error("Failed to remove missing product from cart:", pid, e);
          }
        })();
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productQueries, cartItems]);

  const removeMutation = useMutation({
    mutationFn: removeCartItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });

  // updateMutation removed — backend does not support PUT /cart/update

  const handleRemove = async (productId) => {
    setLoadingRemove((prev) => new Set(prev).add(productId));
    try {
      await removeMutation.mutateAsync(productId);
    } finally {
      setLoadingRemove((prev) => {
        const next = new Set(prev);
        next.delete(productId);
        return next;
      });
    }
  };

  const handleQuantityChange = async (productId, newQuantity) => {
    if (newQuantity < 1) return;
    setLoadingUpdate((prev) => new Set(prev).add(productId));
    try {
      const prev = cartItems.find((c) => c.product_id === productId);
      const prevQty = Number(prev?.quantity) || 0;

      if (newQuantity > prevQty) {
        // increase: call POST /cart/add with delta
        const delta = newQuantity - prevQty;
        await api.post("/cart/add", { product_id: productId, quantity: delta });
      } else if (newQuantity < prevQty) {
        // decrease: call DELETE /cart/remove (backend removes the product)
        await api.delete("/cart/remove", { data: { product_id: productId } });
        // If backend removes entire item, UI will refresh from server
      }

      queryClient.invalidateQueries({ queryKey: ["cart"] });
    } catch (e) {
      console.error("Quantity update failed:", e);
    } finally {
      setLoadingUpdate((prev) => {
        const next = new Set(prev);
        next.delete(productId);
        return next;
      });
    }
  };

  // Calculate subtotal dynamically
  const subtotal = (Array.isArray(mergedCart) ? mergedCart : []).reduce(
    (acc, item) => acc + (Number(item.product?.price ?? item.price) || 0) * (Number(item.quantity) || 0),
    0
  );

  // Show error early to avoid infinite loading
  if (error) {
    return (
      <div className="container mx-auto px-4 py-32 text-center">
        <div className="mb-6 text-7xl">⚠️</div>
        <p className="text-red-600 text-3xl font-bold mb-3">Failed to load cart</p>
        <p className="text-gray-500 text-lg mb-10">{error.message || "Failed to load your cart. Please try again."}</p>
      </div>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-32 text-center">
        <div className="inline-block">
          <div className="animate-spin mb-6">
            <p className="text-7xl">🛒</p>
          </div>
          <p className="text-gray-600 text-2xl font-bold">Loading your cart...</p>
        </div>
      </div>
    );
  }

  // Fail-safe: if normalization didn't produce an array, show error
  if (!isLoading && !Array.isArray(cartItems)) {
    return (
      <div className="container mx-auto px-4 py-32 text-center">
        <div className="mb-6 text-7xl">⚠️</div>
        <p className="text-red-600 text-3xl font-bold mb-3">Cart data error</p>
        <p className="text-gray-500 text-lg mb-10">Unexpected cart response from server.</p>
      </div>
    );
  }

  // Handle empty cart when backend returns an empty array
  if (!isLoading && Array.isArray(cartItems) && cartItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-32 text-center">
        <div className="mb-6 text-7xl animate-bounce">🛒</div>
        <p className="text-gray-600 text-3xl font-bold mb-3">Your Cart is Empty</p>
        <p className="text-gray-500 text-lg mb-10">Looks like you haven't added anything yet.</p>
        <Link to="/" className="inline-block bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white font-bold px-8 py-4 rounded-lg transition-all duration-300 shadow-lg hover:shadow-2xl text-lg uppercase">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-20">
      <h1 className="text-5xl font-extrabold mb-16 text-gray-800">Shopping Cart</h1>

      {Array.isArray(mergedCart) && mergedCart.map((item) => (
        <div
          key={item.product_id}
          className="flex flex-col md:flex-row items-center gap-8 bg-white shadow-xl rounded-2xl p-8 mb-8 hover:shadow-2xl transition-all duration-300 border border-gray-100"
        >
          {/* Product Image */}
          <div className="w-full md:w-48 flex-shrink-0">
            <img
              src={resolveImagePath(item.product)}
              alt={item.product?.name || "Product"}
              className="w-full h-48 object-cover rounded-xl shadow-lg"
              onError={(e) => { e.target.onerror = null; e.target.src = "/images/fallback.jpg" }}
            />
          </div>

          {/* Product Details */}
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-2xl text-gray-800 mb-3">{item.product?.name || "Unknown Product"}</h3>
            <p className="text-yellow-600 font-bold text-3xl mb-6">₹ {Number(item.product?.price || 0).toFixed(2)}</p>
            <div className="flex items-center gap-4">
              <span className="text-gray-600 text-base">Quantity:</span>
              <div className="flex items-center gap-3 bg-gray-100 rounded-lg p-2">
                <button
                  onClick={() => handleQuantityChange(item.product_id, (Number(item.quantity) || 1) - 1)}
                  disabled={loadingUpdate.has(item.product_id)}
                  className="px-4 py-2 bg-white hover:bg-gray-200 disabled:bg-gray-100 rounded-lg font-bold text-lg transition-all duration-300 shadow-sm disabled:cursor-not-allowed"
                >
                  −
                </button>
                <span className="text-lg font-semibold w-8 text-center">{item.quantity || 1}</span>
                <button
                  onClick={() => handleQuantityChange(item.product_id, (Number(item.quantity) || 1) + 1)}
                  disabled={loadingUpdate.has(item.product_id)}
                  className="px-4 py-2 bg-white hover:bg-gray-200 disabled:bg-gray-100 rounded-lg font-bold text-lg transition-all duration-300 shadow-sm disabled:cursor-not-allowed"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Remove Button */}
          <button
            onClick={() => handleRemove(item.product_id)}
            disabled={loadingRemove.has(item.product_id)}
            className="bg-red-500 hover:bg-red-600 disabled:bg-red-300 text-white font-bold px-6 py-3 rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl text-base disabled:cursor-not-allowed"
          >
            {loadingRemove.has(item.product_id) ? "Removing..." : "Remove"}
          </button>
        </div>
      ))}

      {/* Checkout Section */}
      <div className="mt-16 bg-gradient-to-r from-yellow-50 to-gray-50 rounded-2xl p-10 border-2 border-yellow-200 shadow-xl">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div>
            <p className="text-gray-700 text-xl mb-3 font-semibold">Order Summary</p>
            <div className="space-y-4">
              <div className="flex justify-between text-lg text-gray-700">
                <span>Subtotal:</span>
                <span className="font-bold">₹ {subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-lg text-gray-700">
                <span>Shipping:</span>
                <span className="font-bold text-green-600">FREE</span>
              </div>
              <div className="border-t-2 border-yellow-300 pt-4">
                <p className="text-3xl font-extrabold text-yellow-600 flex justify-between">
                  <span>Total:</span>
                  <span>₹ {subtotal.toFixed(2)}</span>
                </p>
              </div>
            </div>
          </div>

          <div>
            <button
              onClick={() => navigate("/checkout")}
              className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white font-bold py-5 px-8 rounded-xl transition-all duration-300 shadow-2xl hover:shadow-2xl text-xl uppercase tracking-widest transform hover:scale-105 mb-4"
            >
              Proceed to Checkout
            </button>
            <Link to="/" className="block text-center text-yellow-600 hover:text-yellow-700 font-semibold transition-colors duration-300">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
;