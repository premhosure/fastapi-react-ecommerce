import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect, useRef } from "react";
import { productsService } from "@/services/products.service";
import { ProductCard } from "@/components/Products/ProductCard";
import { resolveImagePath } from "@/utils/imageResolver";

export const Home = () => {
  const [searchInput, setSearchInput] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedSort, setSelectedSort] = useState("Default");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const debounceTimer = useRef(null);
  
  // Debounce search input with 500ms delay
  useEffect(() => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }
    
    debounceTimer.current = setTimeout(() => {
      setDebouncedSearch(searchInput.toLowerCase());
    }, 500);

    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, [searchInput]);

  // when category or sort changes we keep showing all matching products

  // Fetch full product list and perform client-side filtering/sorting
  const { data: products = [], isLoading, error } = useQuery({
    queryKey: ["products-all"],
    queryFn: async () => await productsService.getProducts(),
  });

  const categories = ["All", "Electronics", "Home", "Fashion", "Accessories"];
  const sortOptions = ["Default", "Price Low to High", "Price High to Low", "Name A-Z", "Rating High to Low"];

  // Client-side filtering: category, search, sort. No slicing/pagination here.
  const filteredByCategory = (!selectedCategory || selectedCategory.toLowerCase() === "all")
    ? products
    : (products || []).filter((product) => product.category && product.category.toLowerCase() === selectedCategory.toLowerCase());

  const filteredBySearch = debouncedSearch
    ? filteredByCategory.filter((p) => {
        const hay = ((p.name || "") + " " + (p.description || "")).toLowerCase();
        return hay.includes(debouncedSearch.toLowerCase());
      })
    : filteredByCategory;

  const sortMap = {
    "Price Low to High": (a, b) => (Number(a.price) || 0) - (Number(b.price) || 0),
    "Price High to Low": (a, b) => (Number(b.price) || 0) - (Number(a.price) || 0),
    "Name A-Z": (a, b) => (String(a.name || "")).localeCompare(String(b.name || "")),
    "Rating High to Low": (a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0),
  };

  const filteredProducts = (filteredBySearch || []).slice().sort((a, b) => {
    if (selectedSort && selectedSort !== "Default" && sortMap[selectedSort]) return sortMap[selectedSort](a, b);
    return 0;
  });

  const visibleTotal = filteredProducts.length;

  if (error) {
    return (
      <div className="container mx-auto max-w-7xl px-8 py-32">
        <div className="text-center">
          <p className="text-red-600 text-2xl font-bold mb-6">⚠️ Error Loading Products</p>
          <p className="text-gray-600 mb-8">Please check your connection and try again</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white font-bold px-12 py-4 rounded-lg text-lg shadow-lg hover:shadow-xl transition-all duration-300"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // No HEAD pre-checks: render products directly and rely on image onError fallback

  return (
    <>
      {/* ===== HERO SECTION ===== */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white py-32 px-4">
        {/* Animated background elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-yellow-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-yellow-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        
        <div className="container mx-auto max-w-7xl relative z-10">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            {/* Left Content */}
            <div className="space-y-8">
              <div className="inline-block">
                <span className="bg-yellow-500 bg-opacity-20 text-yellow-400 font-bold text-sm uppercase tracking-widest px-4 py-2 rounded-full border border-yellow-500 border-opacity-50">
                  🎯 Welcome to Shopy
                </span>
              </div>
              
              <h1 className="text-6xl md:text-7xl font-black leading-tight">
                Discover Your Next <span className="bg-gradient-to-r from-yellow-400 to-yellow-600 bg-clip-text text-transparent">Favorite</span> Product
              </h1>
              
              <p className="text-xl text-gray-300 leading-relaxed max-w-xl">
                Explore thousands of premium products across Electronics, Home, Fashion, and more. Unbeatable prices, guaranteed quality, and fast delivery.
              </p>
              
              <div className="flex flex-wrap gap-6 pt-8">
                  <Link
                    to="/"
                    className="inline-flex items-center bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white font-bold px-10 py-4 rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 group"
                  >
                    <span>Shop Now</span>
                    <span className="ml-3 group-hover:translate-x-2 transition-transform">→</span>
                  </Link>
                <Link
                  to="/about"
                  className="inline-flex items-center border-2 border-yellow-500 text-white font-bold px-10 py-4 rounded-lg hover:bg-yellow-500 hover:bg-opacity-10 transition-all duration-300"
                >
                  Learn More
                </Link>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-6 pt-8 border-t border-gray-700">
                <div>
                  <p className="text-3xl font-black text-yellow-400">30+</p>
                  <p className="text-gray-400 text-sm">Premium Products</p>
                </div>
                <div>
                  <p className="text-3xl font-black text-yellow-400">4.5★</p>
                  <p className="text-gray-400 text-sm">Avg Rating</p>
                </div>
                <div>
                  <p className="text-3xl font-black text-yellow-400">24/7</p>
                  <p className="text-gray-400 text-sm">Support</p>
                </div>
              </div>
            </div>

            {/* Right Hero Image */}
            <div className="flex justify-center">
              <div className="relative w-full max-w-md h-full">
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-3xl opacity-10 blur-2xl"></div>
                <img
                  src="https://cdn-icons-png.flaticon.com/512/1159/1159633.png"
                  alt="Shopping Bags"
                  className="relative w-full drop-shadow-2xl hover:scale-105 transition-transform duration-500"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== FEATURED PRODUCTS SECTION ===== */}
      <section className="container mx-auto max-w-7xl px-4 py-20">
        {/* Section Header */}
        {debouncedSearch ? (
          <div className="mb-20 space-y-4">
            <div className="inline-block">
              <span className="text-yellow-600 font-bold text-sm uppercase tracking-widest px-4 py-2 bg-yellow-50 rounded-full">
                Search Results
              </span>
            </div>
            <h2 className="text-5xl md:text-6xl font-black text-gray-900">{debouncedSearch}</h2>
              <p className="text-gray-600 text-xl max-w-2xl">
              Found <span className="font-bold text-yellow-600">{visibleTotal}</span> product{visibleTotal !== 1 ? 's' : ''}
            </p>
          </div>
        ) : (
          <div className="mb-20 space-y-4">
            <div className="inline-block">
              <span className="text-yellow-600 font-bold text-sm uppercase tracking-widest px-4 py-2 bg-yellow-50 rounded-full">
                ✨ Featured Collection
              </span>
            </div>
            <h2 className="text-5xl md:text-6xl font-black text-gray-900">
              Premium <span className="bg-gradient-to-r from-yellow-600 to-yellow-500 bg-clip-text text-transparent">Selection</span>
            </h2>
            <p className="text-gray-600 text-xl max-w-2xl">
              Handpicked quality products across all categories for you
            </p>
          </div>
        )}

        {/* Search Bar */}
        <div className="mb-12">
          <input
            type="text"
            placeholder="Search products by name or description (e.g., wireless, headphones)..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full px-6 py-4 text-lg border-2 border-gray-300 rounded-full focus:border-yellow-500 focus:outline-none transition-colors duration-300 shadow-md"
          />
        </div>

        {/* Filters Row */}
        <div className="mb-16 space-y-6 md:space-y-0 md:flex flex-wrap justify-between items-center gap-6">
          {/* Category Buttons */}
          <div className="flex flex-wrap gap-3">
            {["All", "Electronics", "Home", "Fashion", "Accessories"].map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-6 py-3 rounded-full font-bold transition-all duration-300 text-sm uppercase tracking-wide ${
                  selectedCategory === category
                    ? "bg-gradient-to-r from-yellow-500 to-yellow-600 text-white shadow-lg scale-105"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {category === "All" ? "👁️ All" : category}
              </button>
            ))}
          </div>

          {/* Sort Dropdown */}
          <div className="relative">
            <select
              value={selectedSort}
              onChange={(e) => setSelectedSort(e.target.value)}
              className="appearance-none px-6 py-3 pr-12 rounded-full font-bold text-sm border-2 border-gray-300 bg-white text-gray-700 cursor-pointer hover:border-yellow-500 focus:border-yellow-600 focus:outline-none transition-colors duration-300"
            >
              <option value="Default">Sort by: Default</option>
              <option value="Price Low to High">Sort by: Price Low to High</option>
              <option value="Price High to Low">Sort by: Price High to Low</option>
              <option value="Name A-Z">Sort by: Name A-Z</option>
              <option value="Rating High to Low">Sort by: Rating High to Low</option>
            </select>
            <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500 pointer-events-none">▼</span>
          </div>
        </div>

        {/* Loading Skeleton */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="bg-gradient-to-br from-gray-200 to-gray-100 rounded-2xl h-80 animate-pulse shadow-md" />
            ))}
          </div>
        ) : (products || []).length === 0 ? (
          /* Empty State */
          <div className="text-center py-32">
            <div className="text-6xl mb-6">🔍</div>
            <p className="text-gray-900 text-3xl font-bold mb-3">No Products Found</p>
            <p className="text-gray-600 text-lg mb-8">Try a different search or category</p>
            <button
              onClick={() => {
                setSearchInput("");
                setSelectedCategory("All");
                setSelectedSort("Default");
              }}
              className="inline-block bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white font-bold px-10 py-4 rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              Browse All Products
            </button>
          </div>
        ) : (
          <>
            {/* Product Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-12 items-stretch justify-items-stretch">
                  {filteredProducts
                    ?.map((product, idx) => {
                      // Normalize id robustly
                      let raw = product?._id ?? product?.id ?? null;
                      if (raw && typeof raw === "object") raw = raw.$oid ?? raw["$oid"] ?? null;
                      const pid = raw ? String(raw).trim() : "";
                      return { product, pid, idx };
                    })
                    .filter(({ pid }) => pid.length > 0)
                    .map(({ product, pid, idx }) => (
                      <ProductCard
                        key={pid || `p-${idx}`}
                        _id={pid}
                        name={product.name}
                        description={product.description}
                        price={product.price}
                        image={product.image}
                        rating={product.rating || 4.5}
                        category={product.category}
                      />
                    ))}
            </div>
            
          </>
        )}
      </section>

      {/* ===== FEATURES SECTION ===== */}
      <section className="bg-gradient-to-r from-slate-50 to-gray-50 py-20 my-20">
        <div className="container mx-auto max-w-7xl px-4">
          <h3 className="text-4xl font-black text-center text-gray-900 mb-16">Why Shop With Us?</h3>
          
          <div className="grid md:grid-cols-4 gap-8">
            {/* Feature 1 */}
            <div className="bg-white p-8 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 hover:scale-105 text-center group">
              <div className="inline-block bg-yellow-100 p-4 rounded-full mb-6 group-hover:bg-yellow-500 group-hover:text-white transition-all duration-300">
                <span className="text-3xl">⚡</span>
              </div>
              <h4 className="text-xl font-bold text-gray-900 mb-3">Fast Delivery</h4>
              <p className="text-gray-600">Quick and reliable shipping to your doorstep within 2-3 business days</p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white p-8 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 hover:scale-105 text-center group">
              <div className="inline-block bg-yellow-100 p-4 rounded-full mb-6 group-hover:bg-yellow-500 group-hover:text-white transition-all duration-300">
                <span className="text-3xl">🛡️</span>
              </div>
              <h4 className="text-xl font-bold text-gray-900 mb-3">100% Authentic</h4>
              <p className="text-gray-600">All products are verified and guaranteed to be original and high quality</p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white p-8 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 hover:scale-105 text-center group">
              <div className="inline-block bg-yellow-100 p-4 rounded-full mb-6 group-hover:bg-yellow-500 group-hover:text-white transition-all duration-300">
                <span className="text-3xl">💰</span>
              </div>
              <h4 className="text-xl font-bold text-gray-900 mb-3">Best Prices</h4>
              <p className="text-gray-600">Competitive pricing with frequent discounts and special offers</p>
            </div>

            {/* Feature 4 */}
            <div className="bg-white p-8 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 hover:scale-105 text-center group">
              <div className="inline-block bg-yellow-100 p-4 rounded-full mb-6 group-hover:bg-yellow-500 group-hover:text-white transition-all duration-300">
                <span className="text-3xl">🎧</span>
              </div>
              <h4 className="text-xl font-bold text-gray-900 mb-3">24/7 Support</h4>
              <p className="text-gray-600">Dedicated customer support team ready to help anytime</p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== CTA SECTION ===== */}
      <section className="container mx-auto max-w-7xl px-4 py-20">
        <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-3xl p-16 text-white text-center shadow-2xl">
          <h3 className="text-4xl md:text-5xl font-black mb-6">Ready to Find Your Perfect Product?</h3>
          <p className="text-xl opacity-90 mb-10 max-w-2xl mx-auto">
            Get started now and enjoy exclusive deals, fast shipping, and premium quality products
          </p>
          <Link
            to="/"
            className="inline-block bg-white text-yellow-600 font-bold px-12 py-4 rounded-lg hover:bg-gray-50 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
          >
            Explore All Products
          </Link>
        </div>
      </section>
    </>
  );
};

