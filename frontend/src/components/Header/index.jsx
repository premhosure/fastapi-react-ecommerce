import { Link, useNavigate } from "react-router-dom";
import { FaShoppingCart, FaUser, FaSignOutAlt, FaSearch } from "react-icons/fa";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";

export default function Header() {
  const [searchInput, setSearchInput] = useState("");
  const { cart } = useCart();
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const totalItems = cart.reduce(
    (sum, item) => sum + (item.quantity || 0),
    0
  );

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchInput.trim()) {
      navigate(`/?search=${encodeURIComponent(searchInput)}`);
      setSearchInput("");
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white shadow-2xl border-b-4 border-yellow-500">
      <nav className="container mx-auto h-24 flex items-center justify-between px-6 gap-8">
        <Link to="/" className="text-4xl font-extrabold flex-shrink-0">
          <span className="text-yellow-500">Shop</span>y
        </Link>

        {/* Center Navigation & Search */}
        <div className="hidden md:flex items-center gap-8 flex-1 justify-center">
          <Link to="/about" className="hover:text-yellow-500 transition-colors duration-300 text-base uppercase tracking-wide">
            About
          </Link>
          <Link to="/contact" className="hover:text-yellow-500 transition-colors duration-300 text-base uppercase tracking-wide">
            Contact
          </Link>
          
          {/* Search Bar */}
          <form onSubmit={handleSearch} className="flex items-center">
            <input
              type="text"
              placeholder="Search products..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="px-4 py-2 rounded-l-lg border-2 border-gray-300 focus:border-yellow-500 focus:outline-none text-sm"
            />
            <button
              type="submit"
              className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-r-lg transition-colors duration-300"
            >
              <FaSearch />
            </button>
          </form>
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-6 flex-shrink-0">
          {/* Cart Icon */}
          <Link
            to="/cart"
            className="relative text-4xl text-gray-700 hover:text-yellow-500 transition-colors duration-300 hover:scale-110 transform"
          >
            <FaShoppingCart />

            {totalItems > 0 && (
              <span className="absolute -top-3 -right-4 bg-gradient-to-br from-red-500 to-red-600 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-lg animate-pulse">
                {totalItems}
              </span>
            )}
          </Link>

          {/* Auth */}
          {isAuthenticated ? (
            <div className="flex items-center gap-2 border-l-2 border-gray-200 pl-6">
              <Link
                to="/profile"
                className="flex items-center gap-2 text-gray-700 hover:text-yellow-500 transition-colors duration-300 text-base font-semibold"
              >
                <FaUser className="text-xl" />
                <span className="hidden sm:inline">Profile</span>
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 text-gray-600 hover:text-red-500 transition-colors duration-300 text-base"
              >
                <FaSignOutAlt />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white px-6 py-3 rounded-lg transition-all duration-300 shadow-lg hover:shadow-2xl font-bold uppercase tracking-widest text-sm transform hover:scale-105"
            >
              Login
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}