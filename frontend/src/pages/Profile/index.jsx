import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useEffect, useState } from "react";
import api from "@/api/api";
import { resolveImagePath } from "@/utils/imageResolver";
import { useWishlist } from "@/context/WishlistContext";
import { useQuery } from "@tanstack/react-query";

const TOKEN_KEY = import.meta.env.VITE_TOKEN_KEY || "access_token";

export function Profile() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  // Fetch orders via centralized api client
  const { data: orders = [], isLoading: loadingOrders } = useQuery({
    queryKey: ["orders"],
    queryFn: async () => {
      const res = await api.get("/orders/");
      return Array.isArray(res.data) ? res.data : [];
    },
    enabled: !!localStorage.getItem("access_token"),
  });
  const [account, setAccount] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("account_info")) || {};
    } catch {
      return {};
    }
  });

  const { wishlist, removeFromWishlist } = useWishlist();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  // Determine email from token or account info
  const token = localStorage.getItem(TOKEN_KEY);
  let userEmail = account.email || "";

  if (token && !userEmail) {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      userEmail = payload.user || payload.email || "";
    } catch (e) {
      userEmail = userEmail || "";
    }
  }

  useEffect(() => {
    // keep account info displayed; orders are fetched via react-query above
  }, [userEmail]);

  const handleAccountSave = () => {
    localStorage.setItem("account_info", JSON.stringify(account));
    alert("Account info saved locally.");
  };

  return (
    <section className="min-h-screen py-12 bg-gradient-to-br from-gray-50 via-white to-yellow-50">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="bg-white shadow-2xl rounded-2xl p-8 border border-gray-100">
            <div className="text-center mb-8">
              <div className="w-32 h-32 mx-auto bg-gradient-to-br from-yellow-300 to-yellow-500 rounded-full flex items-center justify-center mb-4 shadow-2xl">
                <span className="text-4xl font-black text-white">{(account.name || userEmail || 'U').charAt(0).toUpperCase()}</span>
              </div>
              <h1 className="text-3xl font-black text-gray-800 mb-1">My Account</h1>
              <p className="text-gray-500">Manage your profile and settings</p>
            </div>

            <div className="space-y-4">
              <label className="block text-gray-700 font-semibold">Full Name</label>
              <input value={account.name || ''} onChange={(e) => setAccount((s) => ({ ...s, name: e.target.value }))} className="w-full px-4 py-3 border rounded-lg" />

              <label className="block text-gray-700 font-semibold">Email</label>
              <input value={account.email || ''} onChange={(e) => setAccount((s) => ({ ...s, email: e.target.value }))} className="w-full px-4 py-3 border rounded-lg" />

              <div className="flex gap-3">
                <button onClick={handleAccountSave} className="flex-1 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white font-bold py-3 rounded-lg">Save</button>
                <button onClick={handleLogout} className="flex-1 bg-red-500 text-white font-bold py-3 rounded-lg">Logout</button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-100 mb-6">
              <h2 className="text-2xl font-bold mb-4">Order History</h2>
              {loadingOrders ? (
                <p>Loading orders...</p>
              ) : orders.length === 0 ? (
                <p className="text-gray-600">No orders found for {userEmail || 'your account'}.</p>
              ) : (
                <div className="space-y-4">
                  {orders.map((o) => (
                    <div key={o._id} className="p-4 rounded-lg border">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-bold">Order #{o._id}</p>
                          <p className="text-sm text-gray-600">{o.created_at ? new Date(o.created_at).toLocaleString() : ''}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-black text-lg">₹{o.total}</p>
                          <p className="text-sm text-gray-600">{o.status}</p>
                        </div>
                      </div>

                      <details className="mt-3">
                        <summary className="cursor-pointer text-sm text-yellow-600">View items ({o.items?.length || 0})</summary>
                        <ul className="mt-2 ml-4 list-disc text-sm text-gray-700">
                          {o.items?.map((it, idx) => (
                            <li key={idx}>{it.quantity} x {it.name} — ₹{it.price}</li>
                          ))}
                        </ul>
                      </details>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-100">
              <h2 className="text-2xl font-bold mb-4">Wishlist</h2>
              {wishlist.length === 0 ? (
                <p className="text-gray-600">No items in wishlist.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {wishlist.map((p) => (
                    <div key={p._id} className="p-4 border rounded-lg flex items-center gap-4">
                      <img src={resolveImagePath(p)} alt={p.name} className="w-20 h-20 object-cover rounded" onError={(e)=>{e.currentTarget.onerror=null; e.currentTarget.src='/images/fallback.jpg'}} />
                      <div className="flex-1">
                        <div className="font-bold">{p.name}</div>
                        <div className="text-yellow-600 font-black">₹{p.price}</div>
                      </div>
                      <button onClick={() => removeFromWishlist(p._id)} className="text-red-500 font-bold">Remove</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
