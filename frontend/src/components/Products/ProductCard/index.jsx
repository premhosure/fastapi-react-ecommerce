import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useWishlist } from "@/context/WishlistContext";
import { useAuth } from "@/context/AuthContext";
import api from "@/api/api";
import { resolveImagePath } from "@/utils/imageResolver";

export const ProductCard = ({ _id, name, price, image, description, rating = 4.5, category }) => {
  const { wishlist, toggleWishlist } = useWishlist();
  const [isAdding, setIsAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const navigate = useNavigate();
  const { isAuthenticated, token } = useAuth();

  const isWishlisted = wishlist.some((p) => String(p._id) === String(_id));

  const getFallbackImage = () => {
    // Choose representative images by category or keyword
    if (image) return image;
    const cat = (category || '').toLowerCase();
    if (cat.includes('electron')) return 'https://images.unsplash.com/photo-1510557880182-3d4d3e5f0f3e?w=800&q=80';
    if (cat.includes('home')) return 'https://images.unsplash.com/photo-1481277542470-605612bd2d61?w=800&q=80';
    if (cat.includes('fashion')) return 'https://images.unsplash.com/photo-1520975917405-3b6b7b7c7a4a?w=800&q=80';
    if (cat.includes('accessor')) return 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=800&q=80';
    // generic fallback
    return '/images/fallback.jpg';
  };

  const generateImagePath = (n) => {
    if (!n) return "/images/fallback.jpg";
    return (
      "/images/" +
      n
        .toLowerCase()
        .replace(/\s+/g, "")
        .replace(/[^a-z0-9]/g, "") +
      ".jpg"
    );
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    setIsAdding(true);
    try {
      await api.post("/cart/add", { product_id: _id, quantity: 1 });

      // Show success feedback
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 2000);
    } catch (error) {
      console.error("Add to cart error:", error);
      alert(error.response?.data?.detail || error.message || "Error adding item to cart");
    } finally {
      setIsAdding(false);
    }
  };

  const renderStars = (rating) => {
    return (
      <div className="flex items-center gap-1">
        {[...Array(5)].map((_, i) => (
          <span key={i} className={`text-lg ${
            i < Math.floor(rating) ? 'text-yellow-400' : 'text-gray-300'
          }`}>
            ★
          </span>
        ))}
        <span className="text-sm text-gray-500 ml-2">({rating})</span>
      </div>
    );
  };

  return (
    <Link to={`/product/${_id}`} className="group bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden hover:-translate-y-2 border border-gray-100 max-w-xs w-full">
      <div className="relative h-64 overflow-hidden bg-gray-100">
        <img
          src={resolveImagePath({ name, image })}
          alt={name}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = "/images/fallback.jpg";
          }}
          style={{
            width: "100%",
            height: "200px",
            objectFit: "cover",
          }}
        />

        <button
          onClick={(ev) => { ev.preventDefault(); toggleWishlist({ _id, name, price, image }); }}
          className={`absolute top-4 left-4 rounded-full p-2 shadow-md transition-all ${isWishlisted ? 'bg-red-500 text-white' : 'bg-white text-gray-700'}`}
          aria-label="Toggle wishlist"
        >
          {isWishlisted ? '❤' : '♡'}
        </button>

        <div className="absolute top-4 right-4 bg-gradient-to-br from-yellow-400 to-yellow-500 text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg">
          Sale
        </div>
      </div>

      <div className="p-6">
        <h3 className="font-bold text-xl mb-3 line-clamp-2 text-gray-800 group-hover:text-yellow-600 transition-colors">{name}</h3>
        
        <div className="mb-3">
          {renderStars(rating)}
        </div>

        <p className="text-sm text-gray-600 line-clamp-2 mb-4 leading-relaxed h-10">{description}</p>
        
        <div className="flex items-baseline justify-between mb-5">
          <p className="text-yellow-600 font-bold text-2xl">₹ {price}</p>
          <p className="text-gray-400 line-through text-sm">₹ {Math.round(price * 1.2)}</p>
        </div>

        <button onClick={handleAdd} disabled={isAdding} className={`w-full font-bold py-3 rounded-lg transition-all duration-300 text-base shadow-lg hover:shadow-xl transform hover:scale-105 ${
          justAdded 
            ? 'bg-gradient-to-r from-green-500 to-green-600 text-white' 
            : 'bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 active:scale-95 text-white disabled:opacity-70'
        }`}>
          {isAdding ? "Adding..." : justAdded ? "✓ Added!" : "Add to Cart"}
        </button>
      </div>
    </Link>
  );
};