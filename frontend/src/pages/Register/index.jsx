import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authService } from "@/services/auth.service";

export function Register() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [state, setState] = useState({
    email: "",
    password: "",
    password_confirmation: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (state.password !== state.password_confirmation) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    try {
      const result = await authService.signup({
        email: state.email,
        password: state.password,
        password_confirmation: state.password_confirmation,
      });

      if (result?.error) {
        setError(result.error);
      } else if (result?.message) {
        // Registration successful
        navigate("/login");
      }
    } catch (err) {
      console.error("Registration error:", err);
      setError("Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="min-h-screen py-16 bg-gradient-to-br from-gray-50 via-white to-yellow-50">
      <div className="container mx-auto px-4 flex justify-center">
        <form
          onSubmit={handleSubmit}
          className="shadow-2xl rounded-2xl w-full max-w-md px-10 py-12 bg-white border border-gray-100"
        >
          <div className="text-center mb-10">
            <h2 className="text-4xl font-extrabold text-gray-800 mb-2">
              Create Account
            </h2>
            <p className="text-gray-600 text-lg">Join Shopy today</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border-2 border-red-300 text-red-700 rounded-lg font-semibold text-sm">
              {error}
            </div>
          )}

          <div className="flex flex-col mb-6 w-full">
            <label className="font-bold text-gray-700 mb-3 text-lg">Email Address</label>
            <input
              type="email"
              className="px-5 py-4 outline-none border-2 border-gray-300 rounded-lg focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200 text-base transition-all duration-300 hover:border-yellow-300"
              placeholder="you@example.com"
              value={state.email}
              onChange={(e) => setState({ ...state, email: e.target.value })}
              required
            />
          </div>

          <div className="flex flex-col mb-6 w-full">
            <label className="font-bold text-gray-700 mb-3 text-lg">Password</label>
            <input
              type="password"
              className="px-5 py-4 outline-none border-2 border-gray-300 rounded-lg focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200 text-base transition-all duration-300 hover:border-yellow-300"
              placeholder="••••••••"
              value={state.password}
              onChange={(e) => setState({ ...state, password: e.target.value })}
              required
            />
          </div>

          <div className="flex flex-col mb-8 w-full">
            <label className="font-bold text-gray-700 mb-3 text-lg">Confirm Password</label>
            <input
              type="password"
              className="px-5 py-4 outline-none border-2 border-gray-300 rounded-lg focus:border-yellow-500 focus:ring-2 focus:ring-yellow-200 text-base transition-all duration-300 hover:border-yellow-300"
              placeholder="••••••••"
              value={state.password_confirmation}
              onChange={(e) =>
                setState({ ...state, password_confirmation: e.target.value })
              }
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 disabled:from-gray-400 disabled:to-gray-400 text-white font-bold py-4 rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl text-lg uppercase tracking-widest transform hover:scale-105"
          >
            {loading ? "Creating Account..." : "Sign Up"}
          </button>

          <Link
            to="/login"
            className="block text-center w-full mt-8 text-gray-600 hover:text-yellow-600 font-semibold text-base transition-colors duration-300"
          >
            Already have an account? <span className="text-yellow-600 font-bold">Login here</span>
          </Link>
        </form>
      </div>
    </section>
  );
}
