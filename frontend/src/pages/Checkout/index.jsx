import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useQueries, useQueryClient } from "@tanstack/react-query";
import api from "@/api/api";
import { useCart } from "@/context/CartContext";

const TOKEN_KEY = import.meta.env.VITE_TOKEN_KEY || "access_token";

async function fetchCart() {
  // Return raw cart items; Checkout will fetch product details separately
  const res = await api.get("/cart/");
  return res.data.items || [];
}

export const Checkout = () => {
  const navigate = useNavigate();
  const { data: cartItems = [], isLoading, error } = useQuery({
    queryKey: ["cart"],
    queryFn: fetchCart,
    retry: false,
    enabled: !!localStorage.getItem(TOKEN_KEY),
  });

  const { clearCart } = useCart();

  const queryClient = useQueryClient();
  const removedItemsRef = useRef(new Set());

  // Fetch product details for each cart item using useQueries
  const productQueries = useQueries({
    queries: (cartItems || []).map((item) => ({
      queryKey: ["product", item.product_id],
      queryFn: async () => {
        const res = await api.get(`/products/${item.product_id}/`);
        return res.data;
      },
      enabled: !!item.product_id,
      retry: false,
      onError: async (err) => {
        // If product missing, remove it from cart and invalidate once
        if (err?.response?.status === 404 && !removedItemsRef.current.has(item.product_id)) {
          removedItemsRef.current.add(item.product_id);
          try {
            await api.delete("/cart/remove", { data: { product_id: item.product_id } });
          } catch (e) {
            console.error("Failed to remove missing product from cart:", item.product_id, e);
          }
          queryClient.invalidateQueries(["cart"]);
        }
      },
    })),
  });

  const mergedCart = (cartItems || []).map((item, idx) => ({
    ...item,
    product: productQueries[idx]?.data,
  }));

  // Subtotal calculated only from existing products
  const subtotal = mergedCart.reduce((acc, item) => {
    if (!item.product) return acc;
    return acc + (Number(item.product.price) || 0) * (Number(item.quantity) || 0);
  }, 0);

  const [paymentMethod, setPaymentMethod] = useState("card");
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
  });

  const [cardData, setCardData] = useState({
    cardNumber: "",
    cardName: "",
    expiryDate: "",
    cvv: "",
  });

  // total derived from subtotal (shipping & tax are 0)
  const total = subtotal;

  if (error && (error.response?.status === 401 || (error?.message && error.message.includes("Not authenticated")))) {
    return (
      <div className="container mx-auto max-w-7xl px-4 py-32 text-center">
        <p className="text-7xl mb-6">🔐</p>
        <p className="text-gray-600 text-3xl font-bold mb-3">Login Required</p>
        <p className="text-gray-500 text-lg mb-10">Please log in to proceed with checkout.</p>
        <Link to="/login" className="inline-block bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white font-bold px-8 py-4 rounded-lg transition-all duration-300 shadow-lg hover:shadow-2xl text-lg uppercase">
          Login
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-7xl px-4 py-32 text-center">
        <div className="inline-block">
          <div className="animate-spin mb-6">
            <p className="text-7xl">🛒</p>
          </div>
          <p className="text-gray-600 text-2xl font-bold">Loading cart...</p>
        </div>
      </div>
    );
  }

  // redirect to cart when there are no items (prevents blank checkout)
  useEffect(() => {
    if (!isLoading && Array.isArray(cartItems) && cartItems.length === 0) {
      navigate("/cart");
    }
  }, [isLoading, cartItems, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCardChange = (e) => {
    const { name, value } = e.target;
    setCardData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Prefill email from stored account info or token when available
  useEffect(() => {
    try {
      const account = JSON.parse(localStorage.getItem("account_info") || "null");
      if (account?.email) {
        setFormData((s) => ({ ...s, email: account.email }));
        return;
      }
      const tk = localStorage.getItem(TOKEN_KEY);
      if (tk) {
        const parts = tk.split(".");
        if (parts.length === 3) {
          const payload = JSON.parse(atob(parts[1]));
          const email = payload?.email || payload?.user;
          if (email) setFormData((s) => ({ ...s, email }));
        }
      }
    } catch (e) {
      // ignore
    }
  }, []);

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    // Validate form
    if (!formData.firstName || !formData.email || !formData.address || !formData.city) {
      alert("Please fill in all required fields");
      return;
    }

    if (paymentMethod === "card") {
      if (!cardData.cardNumber || !cardData.cardName || !cardData.expiryDate || !cardData.cvv) {
        alert("Please fill in all card details");
        return;
      }
    }

    const token = localStorage.getItem("access_token");
    if (!token) {
      navigate("/login");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        items: mergedCart.map((item) => ({
          product_id: item.product_id,
          quantity: Number(item.quantity) || 1,
          price: Number(item.product?.price) || 0,
          name: item.product?.name || undefined,
        })),
        total: Number(subtotal) || 0,
      };

      // Place order using backend checkout endpoint (server reads cart from DB)
      await api.post("/orders/checkout", {
        shipping_address: `${formData.address}, ${formData.city} ${formData.state} ${formData.zipCode}`.trim(),
        payment_method: paymentMethod,
      });

      // Clear cart via context, invalidate cart and orders, then redirect to profile
      await clearCart();
      queryClient.invalidateQueries(["cart"]);
      queryClient.invalidateQueries(["orders"]);
      setOrderPlaced(true);
      window.location.href = "/#/profile";
    } catch (error) {
      console.error(error);
      const msg = error?.response?.data?.detail || "Failed to place order. Please try again.";
      alert(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (orderPlaced) {
    return (
      <div className="container mx-auto max-w-7xl px-4 py-32">
        <div className="text-center max-w-2xl mx-auto">
          <div className="text-7xl mb-6 animate-bounce">✅</div>
          <h2 className="text-5xl font-black text-gray-900 mb-6">Order Placed Successfully!</h2>
          <p className="text-gray-600 text-xl leading-relaxed mb-8">
            Thank you for your purchase! Your order has been confirmed and will be delivered soon. A confirmation email has been sent to {formData.email}
          </p>
          <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded-lg mb-10">
            <p className="text-blue-900 font-semibold">Order Reference: #ORD{Math.floor(Math.random() * 999999)}</p>
            <p className="text-blue-800 text-sm mt-2">You will receive tracking details via email soon</p>
          </div>
          <p className="text-gray-500 text-sm mb-6">Redirecting to your orders in 3 seconds...</p>
          <Link
            to="/orders"
            className="inline-block bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white font-bold px-12 py-4 rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl text-lg"
          >
            View Your Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 py-20">
      <div className="container mx-auto max-w-7xl px-4">
        <h1 className="text-5xl font-black text-gray-900 mb-16">Checkout</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmitOrder} className="space-y-8">
              {/* Shipping Address Section */}
              <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                  <span className="bg-yellow-500 text-white rounded-full w-8 h-8 flex items-center justify-center mr-3 text-sm font-bold">1</span>
                  Shipping Address
                </h2>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">First Name *</label>
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                      placeholder="John"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Last Name *</label>
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                      placeholder="Doe"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6 mt-6">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Email *</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                      placeholder="john@example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Phone Number *</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                      placeholder="+1 (555) 000-0000"
                    />
                  </div>
                </div>

                <div className="mt-6">
                  <label className="block text-gray-700 font-semibold mb-2">Street Address *</label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                    placeholder="123 Main Street, Apt 4"
                  />
                </div>

                <div className="grid md:grid-cols-3 gap-6 mt-6">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">City *</label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                      placeholder="New York"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">State</label>
                    <input
                      type="text"
                      name="state"
                      value={formData.state}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                      placeholder="NY"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 font-semibold mb-2">Zip Code</label>
                    <input
                      type="text"
                      name="zipCode"
                      value={formData.zipCode}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                      placeholder="10001"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method Section */}
              <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
                  <span className="bg-yellow-500 text-white rounded-full w-8 h-8 flex items-center justify-center mr-3 text-sm font-bold">2</span>
                  Payment Method
                </h2>

                <div className="space-y-4">
                  {/* Credit Card Option */}
                  <label className={`p-6 rounded-xl border-2 cursor-pointer transition-all ${paymentMethod === "card" ? "border-yellow-500 bg-yellow-50" : "border-gray-300 bg-white"}`}>
                    <div className="flex items-center">
                      <input
                        type="radio"
                        name="payment"
                        value="card"
                        checked={paymentMethod === "card"}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="w-5 h-5 text-yellow-500 cursor-pointer"
                      />
                      <span className="text-xl font-bold text-gray-900 ml-3">💳 Credit/Debit Card</span>
                    </div>
                    <p className="text-gray-600 text-sm mt-2 ml-8">Visa, Mastercard, American Express</p>
                  </label>

                  {/* UPI Option */}
                  <label className={`p-6 rounded-xl border-2 cursor-pointer transition-all ${paymentMethod === "upi" ? "border-yellow-500 bg-yellow-50" : "border-gray-300 bg-white"}`}>
                    <div className="flex items-center">
                      <input
                        type="radio"
                        name="payment"
                        value="upi"
                        checked={paymentMethod === "upi"}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="w-5 h-5 text-yellow-500 cursor-pointer"
                      />
                      <span className="text-xl font-bold text-gray-900 ml-3">📱 UPI</span>
                    </div>
                    <p className="text-gray-600 text-sm mt-2 ml-8">Google Pay, PhonePe, Paytm</p>
                  </label>

                  {/* Net Banking Option */}
                  <label className={`p-6 rounded-xl border-2 cursor-pointer transition-all ${paymentMethod === "netbanking" ? "border-yellow-500 bg-yellow-50" : "border-gray-300 bg-white"}`}>
                    <div className="flex items-center">
                      <input
                        type="radio"
                        name="payment"
                        value="netbanking"
                        checked={paymentMethod === "netbanking"}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="w-5 h-5 text-yellow-500 cursor-pointer"
                      />
                      <span className="text-xl font-bold text-gray-900 ml-3">🏦 Net Banking</span>
                    </div>
                    <p className="text-gray-600 text-sm mt-2 ml-8">All major banks</p>
                  </label>

                  {/* Wallet Option */}
                  <label className={`p-6 rounded-xl border-2 cursor-pointer transition-all ${paymentMethod === "wallet" ? "border-yellow-500 bg-yellow-50" : "border-gray-300 bg-white"}`}>
                    <div className="flex items-center">
                      <input
                        type="radio"
                        name="payment"
                        value="wallet"
                        checked={paymentMethod === "wallet"}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="w-5 h-5 text-yellow-500 cursor-pointer"
                      />
                      <span className="text-xl font-bold text-gray-900 ml-3">👛 Digital Wallet</span>
                    </div>
                    <p className="text-gray-600 text-sm mt-2 ml-8">Shopy Wallet, Apple Pay, Samsung Pay</p>
                  </label>

                  {/* Cash on Delivery Option */}
                  <label className={`p-6 rounded-xl border-2 cursor-pointer transition-all ${paymentMethod === "cod" ? "border-yellow-500 bg-yellow-50" : "border-gray-300 bg-white"}`}>
                    <div className="flex items-center">
                      <input
                        type="radio"
                        name="payment"
                        value="cod"
                        checked={paymentMethod === "cod"}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="w-5 h-5 text-yellow-500 cursor-pointer"
                      />
                      <span className="text-xl font-bold text-gray-900 ml-3">🚚 Cash on Delivery</span>
                    </div>
                    <p className="text-gray-600 text-sm mt-2 ml-8">Pay when your order arrives</p>
                  </label>
                </div>

                {/* Card Details Form */}
                {paymentMethod === "card" && (
                  <div className="mt-8 p-6 bg-gray-50 rounded-xl space-y-6 border border-gray-200">
                    <h3 className="font-bold text-gray-900">Card Details</h3>
                    
                    <div>
                      <label className="block text-gray-700 font-semibold mb-2">Card Number *</label>
                      <input
                        type="text"
                        name="cardNumber"
                        value={cardData.cardNumber}
                        onChange={handleCardChange}
                        placeholder="1234 5678 9012 3456"
                        maxLength="19"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                      />
                    </div>

                    <div>
                      <label className="block text-gray-700 font-semibold mb-2">Cardholder Name *</label>
                      <input
                        type="text"
                        name="cardName"
                        value={cardData.cardName}
                        onChange={handleCardChange}
                        placeholder="John Doe"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <label className="block text-gray-700 font-semibold mb-2">Expiry Date *</label>
                        <input
                          type="text"
                          name="expiryDate"
                          value={cardData.expiryDate}
                          onChange={handleCardChange}
                          placeholder="MM/YY"
                          maxLength="5"
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-700 font-semibold mb-2">CVV *</label>
                        <input
                          type="text"
                          name="cvv"
                          value={cardData.cvv}
                          onChange={handleCardChange}
                          placeholder="123"
                          maxLength="3"
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Place Order Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white font-bold py-6 px-8 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl text-xl uppercase tracking-wide disabled:opacity-70"
              >
                {isSubmitting ? "⏳ Processing Order..." : "Place Order"}
              </button>
            </form>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 sticky top-24">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Order Summary</h2>

              {/* Cart Items */}
              <div className="space-y-4 mb-6 pb-6 border-b border-gray-200 max-h-64 overflow-y-auto">
                {mergedCart.map((item) => (
                  <div key={item.product_id} className="flex justify-between text-sm text-gray-700">
                    <span className="truncate">{item.quantity}x {item.product?.name || item.name}</span>
                    <span className="font-semibold whitespace-nowrap ml-2">₹{(Number(item.product?.price) || 0) * (Number(item.quantity) || 1)}</span>
                  </div>
                ))}
              </div>

              {/* Summary Totals */}
              <div className="space-y-4">
                <div className="flex justify-between text-gray-700">
                  <span>Subtotal:</span>
                  <span className="font-semibold">₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Shipping:</span>
                  <span className="font-semibold text-green-600">FREE</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Tax:</span>
                  <span className="font-semibold">₹0</span>
                </div>
                <div className="border-t border-gray-200 pt-4 flex justify-between">
                  <span className="text-xl font-bold text-gray-900">Total:</span>
                  <span className="text-3xl font-black text-yellow-600">₹{subtotal}</span>
                </div>
              </div>

              {/* Security Badge */}
              <div className="mt-8 p-4 bg-green-50 rounded-lg border border-green-200 text-center">
                <p className="text-green-800 font-semibold text-sm">🔒 Secure & Encrypted Payment</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
