import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { productsService } from "@/services/products.service";
import { useWishlist } from "@/context/WishlistContext";
import { useAuth } from "@/context/AuthContext";
import api from "@/api/api";
import { resolveImagePath } from "@/utils/imageResolver";

export const ProductDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [quantity, setQuantity] = useState(1);
    const [added, setAdded] = useState(false);
    const [isAdding, setIsAdding] = useState(false);

    const { isAuthenticated, token: authToken } = useAuth();
    const { wishlist, toggleWishlist } = useWishlist();

    // If id is missing or the string 'undefined', treat as not found immediately
    const safeId = (!id || id === "undefined") ? null : id;
    const { data: product, isLoading, error } = useQuery({
      queryKey: ["product", safeId],
      enabled: Boolean(safeId),
      queryFn: () => productsService.getProduct(safeId),
    });

    if (isLoading) {
        return (
            <div className="container mx-auto max-w-7xl px-4 py-20">
                <div className="text-center animate-pulse">
                    <div className="h-96 bg-gray-200 rounded-2xl mb-8"></div>
                    <div className="h-10 bg-gray-200 rounded mb-4 w-3/4 mx-auto"></div>
                    <div className="h-6 bg-gray-200 rounded mb-4 w-full"></div>
                </div>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="container mx-auto max-w-7xl px-4 py-32">
                <div className="text-center">
                    <div className="text-7xl mb-6">❌</div>
                    <p className="text-3xl font-bold text-red-600 mb-6">Product Not Found</p>
                    <p className="text-gray-600 mb-10">Sorry, we couldn't find this product. It may have been removed or the link might be incorrect.</p>
                    <button
                        onClick={() => navigate("/")}
                        className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white font-bold px-10 py-4 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300"
                    >
                        ← Back to Shop
                    </button>
                </div>
            </div>
        );
    }

    const handleAddToCart = async () => {
      if (!isAuthenticated) {
        navigate("/login");
        return;
      }

        setIsAdding(true);
        try {
            await api.post("/cart/add", { product_id: product._id || product.id, quantity });

            setAdded(true);
            setTimeout(() => setAdded(false), 2000);
        } catch (error) {
            console.error("Add to cart error:", error);
            alert(error.response?.data?.detail || error.message || "Error adding item to cart");
        } finally {
            setIsAdding(false);
        }
    };

    const handleBuyNow = async () => {
        await handleAddToCart();
        navigate("/cart");
    };

    const renderStars = (rating) => {
        return (
            <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                    <span key={i} className={`text-2xl transition-transform ${
                        i < Math.floor(rating) ? 'text-yellow-400' : 'text-gray-300'
                    }`}>
                        ★
                    </span>
                ))}
                <span className="ml-4 text-lg font-semibold text-gray-700">
                    {rating.toFixed(1)} <span className="text-gray-500">({product.reviews || 100} reviews)</span>
                </span>
            </div>
        );
    };

    const inStock = product.stock > 0;

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
            <div className="container mx-auto max-w-7xl px-4 py-16">
                {/* Breadcrumb */}
                <div className="mb-8 flex items-center gap-2 text-gray-600">
                    <button onClick={() => navigate("/")} className="hover:text-yellow-600 transition-colors">Home</button>
                    <span>/</span>
                    <button onClick={() => navigate("/")} className="hover:text-yellow-600 transition-colors">{product.category}</button>
                    <span>/</span>
                    <span className="text-gray-900 font-semibold">{product.name}</span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start mb-20">
                    {/* LEFT: Product Image with Badge */}
                    <div className="relative group">
                        <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-3xl opacity-0 group-hover:opacity-10 blur-2xl transition-opacity duration-500"></div>
                        <div className="relative bg-white rounded-3xl overflow-hidden shadow-xl group-hover:shadow-2xl transition-all duration-300 border border-gray-100">
                                    <img
                                      src={resolveImagePath(product)}
                                      alt={product.name}
                                      onError={(e)=>{e.currentTarget.onerror=null; e.currentTarget.src='/images/fallback.jpg'}}
                                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                    />
                            {product.stock < 5 && product.stock > 0 && (
                                <div className="absolute top-6 right-6 bg-red-500 text-white px-4 py-2 rounded-full text-sm font-bold animate-pulse">
                                    Only {product.stock} left!
                                </div>
                            )}
                        </div>
                    </div>

                    {/* RIGHT: Product Details */}
                    <div className="space-y-8">
                        {/* Category & Badges */}
                        <div className="space-y-3">
                            <div className="flex flex-wrap gap-3">
                                <span className="inline-block bg-gradient-to-r from-yellow-100 to-yellow-50 text-yellow-800 font-bold px-5 py-2 rounded-full text-sm uppercase tracking-widest border border-yellow-300">
                                    {product.category}
                                </span>
                                <span className={`inline-block font-bold px-5 py-2 rounded-full text-sm uppercase tracking-widest ${
                                    inStock 
                                        ? 'bg-green-100 text-green-800 border border-green-300' 
                                        : 'bg-red-100 text-red-800 border border-red-300'
                                }`}>
                                    {inStock ? '✓ In Stock' : '✗ Out of Stock'}
                                </span>
                            </div>
                        </div>

                        {/* Product Name */}
                        <div className="space-y-2">
                            <h1 className="text-5xl lg:text-6xl font-black text-gray-900 leading-tight">
                                {product.name}
                            </h1>
                        </div>

                        {/* Rating */}
                        <div className="pb-6 border-b-2 border-gray-200">
                            {renderStars(product.rating || 4.5)}
                        </div>

                        {/* Description */}
                        <div className="space-y-4">
                            <p className="text-gray-700 text-lg leading-relaxed">
                                {product.description}
                            </p>
                        </div>

                        {/* Price Section */}
                        <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-2xl p-8 border-2 border-yellow-200">
                            <div className="space-y-3">
                                <p className="text-sm text-gray-600 uppercase tracking-widest font-bold">Special Price</p>
                                <p className="text-6xl font-black text-yellow-600">
                                    ₹ {product.price.toLocaleString()}
                                </p>
                                <p className="text-gray-700 font-semibold flex items-center gap-2">
                                    <span className="text-green-600">✓</span> Free shipping on orders over ₹999
                                </p>
                            </div>
                        </div>

                        {/* Stock & Quantity */}
                        {inStock && (
                            <div className="space-y-4 bg-gray-50 rounded-2xl p-6 border border-gray-200">
                                <div className="flex items-center justify-between">
                                    <span className="text-lg font-bold text-gray-900">Select Quantity</span>
                                    <span className="text-sm text-gray-600">Max: 5 units</span>
                                </div>
                                <div className="flex items-center gap-4 bg-white rounded-xl p-2 border border-gray-200 w-fit">
                                    <button
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                        className="w-12 h-12 flex items-center justify-center bg-gray-100 hover:bg-yellow-500 hover:text-white rounded-lg font-bold text-xl transition-all duration-300"
                                    >
                                        −
                                    </button>
                                    <span className="text-2xl font-bold w-12 text-center text-gray-900">{quantity}</span>
                                    <button
                                        onClick={() => setQuantity(Math.min(5, quantity + 1))}
                                        className="w-12 h-12 flex items-center justify-center bg-gray-100 hover:bg-yellow-500 hover:text-white rounded-lg font-bold text-xl transition-all duration-300"
                                    >
                                        +
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Action Buttons */}
                        {inStock ? (
                            <div className="flex flex-col sm:flex-row gap-4 pt-4 items-center">
                            <div className="flex-1">
                                  <button
                                      onClick={handleAddToCart}
                                      disabled={isAdding}
                                      className={`w-full font-bold py-5 px-8 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl text-lg uppercase tracking-widest transform hover:scale-105 flex items-center justify-center gap-2 ${
                                          added 
                                              ? 'bg-green-500 text-white' 
                                              : 'bg-yellow-500 hover:bg-yellow-600 text-white disabled:opacity-70'
                                      }`}
                                  >
                                      {isAdding ? '⏳ Adding...' : added ? '✓ Added to Cart' : '🛒 Add to Cart'}
                                  </button>
                                </div>

                                <div className="w-full sm:w-auto flex gap-3">
                                  <button
                                      onClick={handleBuyNow}
                                      disabled={isAdding}
                                      className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold py-5 px-6 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl text-lg uppercase tracking-widest transform hover:scale-105 disabled:opacity-70"
                                  >
                                      {isAdding ? '⏳ Processing...' : '💳 Buy Now'}
                                  </button>

                                  {/* Wishlist toggle */}
                                  <button
                                    onClick={() => toggleWishlist({ _id: product._id || product.id, name: product.name, price: product.price, image: product.image })}
                                    className={`px-6 py-5 rounded-xl border transition-all ${wishlist.some(w => String(w._id) === String(product._id || product.id)) ? 'bg-red-500 text-white border-red-500' : 'bg-white text-gray-700'}`}
                                  >
                                    {wishlist.some(w => String(w._id) === String(product._id || product.id)) ? '♥ In Wishlist' : '♡ Add to Wishlist'}
                                  </button>
                                </div>
                            </div>
                        ) : (
                            <button
                                onClick={() => navigate("/")}
                                className="w-full bg-gradient-to-r from-gray-400 to-gray-500 text-white font-bold py-5 px-8 rounded-xl text-lg uppercase tracking-widest"
                            >
                                ← Back to Shopping
                            </button>
                        )}

                        {/* Trust Badges */}
                        <div className="grid grid-cols-2 gap-4 pt-6 border-t border-gray-200">
                            <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                                <span className="text-2xl">🛡️</span>
                                <span className="text-sm font-semibold text-gray-800">100% Authentic</span>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg border border-green-200">
                                <span className="text-2xl">↩️</span>
                                <span className="text-sm font-semibold text-gray-800">Easy Returns</span>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg border border-purple-200">
                                <span className="text-2xl">🚚</span>
                                <span className="text-sm font-semibold text-gray-800">Free Shipping</span>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-orange-50 rounded-lg border border-orange-200">
                                <span className="text-2xl">🔒</span>
                                <span className="text-sm font-semibold text-gray-800">Secure Payment</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Reviews Section */}
                <ReviewsSection productId={safeId} />
            </div>
        </div>
    );
};

// Reviews Section Component
function ReviewsSection({ productId }) {
  const queryClient = useQueryClient();
  const [newReview, setNewReview] = useState({ rating: 5, comment: "" });
  const [submittingReview, setSubmittingReview] = useState(false);
  const { isAuthenticated: reviewsAuth } = useAuth();

  // Fetch reviews
  const { data: reviews = [], isLoading: reviewsLoading } = useQuery({
    queryKey: ["product-reviews", productId],
    queryFn: async () => {
      try {
        const { data } = await api.get(`/products/${productId}/reviews`);
        return data || [];
      } catch {
        return [];
      }
    },
    enabled: Boolean(productId),
  });

  // Submit review
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewsAuth) {
      alert("Please log in to submit a review");
      return;
    }

    if (!newReview.comment.trim()) {
      alert("Please write a review");
      return;
    }

    setSubmittingReview(true);
    try {
      await api.post(`/products/${productId}/reviews`, {
        rating: newReview.rating,
        comment: newReview.comment,
      });

      // Success
      setNewReview({ rating: 5, comment: "" });
      queryClient.invalidateQueries({ queryKey: ["product-reviews", productId] });
      alert("Review submitted successfully!");
    } catch (error) {
      alert(error.response?.data?.detail || error.message || "Failed to submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  // Check if user has already reviewed (by checking if their review exists)
  const userHasReviewed = reviews.some((r) => {
    // This is a simple check - in production you'd decode the token to get user email
    return true; // Simplified for now
  });

  const renderStars = (rating) => (
    <div className="flex items-center gap-1">
      {[...Array(5)].map((_, i) => (
        <span key={i} className={`text-xl ${i < rating ? "text-yellow-400" : "text-gray-300"}`}>
          ★
        </span>
      ))}
    </div>
  );

  return (
    <div className="bg-white rounded-2xl p-8 shadow-xl border border-gray-100">
      <h2 className="text-3xl font-black text-gray-900 mb-8">Customer Reviews ({reviews.length})</h2>

      {/* Add Review Form */}
      {reviewsAuth && (
        <form onSubmit={handleSubmitReview} className="mb-10 p-6 bg-gray-50 rounded-xl border border-gray-200">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Share Your Experience</h3>

          <div className="space-y-4">
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Rating</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setNewReview({ ...newReview, rating: star })}
                    className={`text-4xl transition-all ${
                      star <= newReview.rating ? "text-yellow-400 scale-110" : "text-gray-300 hover:text-yellow-200"
                    }`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">Your Review</label>
              <textarea
                value={newReview.comment}
                onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                placeholder="Tell us what you think about this product..."
                rows="4"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200"
              />
            </div>

            <button
              type="submit"
              disabled={submittingReview}
              className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white font-bold py-3 px-8 rounded-lg transition-all disabled:opacity-50"
            >
              {submittingReview ? "Submitting..." : "Submit Review"}
            </button>
          </div>
        </form>
      )}

      {!reviewsAuth && (
        <div className="mb-10 p-6 bg-blue-50 rounded-xl border border-blue-200 text-center">
          <p className="text-blue-900 font-semibold">Please log in to submit a review</p>
        </div>
      )}

      {/* Reviews List */}
      {reviewsLoading ? (
        <p className="text-gray-600">Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <p className="text-gray-600 text-center py-8">No reviews yet. Be the first to review this product!</p>
      ) : (
        <div className="space-y-6">
          {reviews.map((review, idx) => (
            <div key={idx} className="pb-6 border-b border-gray-200 last:border-b-0">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    {renderStars(review.rating)}
                    <span className="text-sm text-gray-600 font-semibold">({review.rating}/5)</span>
                  </div>
                  <p className="text-gray-600 text-sm">{review.user_email || "Anonymous"}</p>
                </div>
              </div>
              <p className="text-gray-800 leading-relaxed">{review.comment}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
};