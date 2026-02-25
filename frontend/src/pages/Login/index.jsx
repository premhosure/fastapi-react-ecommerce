import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authService } from "@/services/auth.service";
import { useAuth } from "@/context/AuthContext";

export function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [state, setState] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await authService.login({
        email: state.email,
        password: state.password,
      });

      if (result?.access_token) {
        login(null, result.access_token);
        navigate("/");
      } else {
        setError(result?.error || "Invalid credentials");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="min-h-screen py-16 bg-gradient-to-br from-gray-50 via-white to-yellow-50">
      <div className="container mx-auto px-4">
        <div className="max-w-md mx-auto bg-white shadow-2xl rounded-2xl p-12 border border-gray-100">
          <div className="text-center mb-10">
            <h2 className="text-4xl font-extrabold text-gray-800 mb-2">
              Welcome Back
            </h2>
            <p className="text-gray-600 text-lg">Sign in to your account</p>
          </div>

          {error && (
            <div className="mb-8 p-4 bg-red-50 border-2 border-red-300 text-red-700 rounded-lg font-semibold text-sm shadow-md">
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="flex flex-col mb-6 w-full">
              <label className="font-bold text-gray-700 mb-3 text-lg">Email Address</label>
              <input
                type="email"
                className="px-5 py-4 outline-none border-2 border-gray-300 rounded-lg focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200 text-base transition-all duration-300 hover:border-yellow-300 placeholder-gray-400"
                placeholder="you@example.com"
                value={state.email}
                onChange={(e) => setState({ ...state, email: e.target.value })}
                required
              />
            </div>

            <div className="flex flex-col mb-8 w-full">
              <label className="font-bold text-gray-700 mb-3 text-lg">Password</label>
              <input
                type="password"
                className="px-5 py-4 outline-none border-2 border-gray-300 rounded-lg focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200 text-base transition-all duration-300 hover:border-yellow-300 placeholder-gray-400"
                placeholder="Enter your password"
                value={state.password}
                onChange={(e) => setState({ ...state, password: e.target.value })}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 disabled:from-gray-400 disabled:to-gray-400 text-white font-bold py-4 rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl text-lg uppercase tracking-widest transform hover:scale-105"
            >
              {loading ? "Signing in..." : "Login"}
            </button>

            <div className="text-center mt-8">
              <p className="text-gray-600 mb-3 text-base">Don't have an account?</p>
              <Link to="/register" className="text-yellow-600 hover:text-yellow-700 font-bold text-lg transition-colors duration-300">
                Create Account
              </Link>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}