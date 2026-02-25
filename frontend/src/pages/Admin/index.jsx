import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/api/api";

const TOKEN_KEY = import.meta.env.VITE_TOKEN_KEY || "access_token";

// Fetch products for admin
async function fetchAdminProducts() {
  const { data } = await api.get("/products/");
  return Array.isArray(data) ? data : [];
}

// Fetch all orders for admin
async function fetchAdminOrders() {
  const { data } = await api.get("/admin/orders");
  return data.orders || [];
}

// Create product
async function createProduct(formData) {
  const { data } = await api.post("/admin/products", formData);
  return data;
}

// Update product
async function updateProduct(productId, formData) {
  const { data } = await api.put(`/admin/products/${productId}`, formData);
  return data;
}

// Delete product
async function deleteProduct(productId) {
  await api.delete(`/admin/products/${productId}`);
}

export function Admin() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("products");
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    image: "",
    stock: "",
  });

  const { data: products = [], isLoading: productsLoading } = useQuery({
    queryKey: ["admin-products"],
    queryFn: fetchAdminProducts,
    enabled: !!localStorage.getItem(TOKEN_KEY),
  });

  const { data: orders = [], isLoading: ordersLoading } = useQuery({
    queryKey: ["admin-orders"],
    queryFn: fetchAdminOrders,
    enabled: !!localStorage.getItem(TOKEN_KEY),
  });

  const createMutation = useMutation({
    mutationFn: createProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      resetForm();
      alert("Product created successfully!");
    },
    onError: (error) => alert(error.message),
  });

  const updateMutation = useMutation({
    mutationFn: ({ productId, data }) => updateProduct(productId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      resetForm();
      alert("Product updated successfully!");
    },
    onError: (error) => alert(error.message),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      alert("Product deleted successfully!");
    },
    onError: (error) => alert(error.message),
  });

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      price: "",
      category: "",
      image: "",
      stock: "",
    });
    setEditingProduct(null);
    setShowForm(false);
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      image: product.image,
      stock: product.stock || 0,
    });
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingProduct) {
      updateMutation.mutate({ productId: editingProduct._id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleDelete = (productId) => {
    if (confirm("Are you sure you want to delete this product?")) {
      deleteMutation.mutate(productId);
    }
  };

  // Calculate stats
  const totalProducts = products.length;
  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((sum, order) => sum + (Number(order.total) || 0), 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 py-12">
      <div className="container mx-auto px-4">
        <div className="mb-12">
          <h1 className="text-5xl font-black text-white mb-3">Admin Dashboard</h1>
          <p className="text-gray-400 text-lg">Manage products and orders</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl p-8 text-white shadow-xl">
            <p className="text-blue-100 text-sm uppercase tracking-widest mb-2">Total Products</p>
            <p className="text-5xl font-black">{totalProducts}</p>
          </div>
          <div className="bg-gradient-to-br from-green-600 to-green-800 rounded-2xl p-8 text-white shadow-xl">
            <p className="text-green-100 text-sm uppercase tracking-widest mb-2">Total Orders</p>
            <p className="text-5xl font-black">{totalOrders}</p>
          </div>
          <div className="bg-gradient-to-br from-yellow-600 to-yellow-800 rounded-2xl p-8 text-white shadow-xl">
            <p className="text-yellow-100 text-sm uppercase tracking-widest mb-2">Revenue</p>
            <p className="text-5xl font-black">₹{totalRevenue.toLocaleString()}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setActiveTab("products")}
            className={`px-8 py-3 rounded-lg font-bold transition-all ${
              activeTab === "products"
                ? "bg-yellow-500 text-gray-900"
                : "bg-gray-700 text-gray-300 hover:bg-gray-600"
            }`}
          >
            📦 Products
          </button>
          <button
            onClick={() => setActiveTab("orders")}
            className={`px-8 py-3 rounded-lg font-bold transition-all ${
              activeTab === "orders"
                ? "bg-yellow-500 text-gray-900"
                : "bg-gray-700 text-gray-300 hover:bg-gray-600"
            }`}
          >
            📋 Orders
          </button>
        </div>

        {/* Products Tab */}
        {activeTab === "products" && (
          <div className="bg-gray-800 rounded-2xl p-8 shadow-2xl">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-bold text-white">Manage Products</h2>
              <button
                onClick={() => {
                  resetForm();
                  setShowForm(!showForm);
                }}
                className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-gray-900 font-bold px-8 py-3 rounded-lg"
              >
                {showForm ? "Cancel" : "+ Add Product"}
              </button>
            </div>

            {/* Product Form */}
            {showForm && (
              <form onSubmit={handleSubmit} className="bg-gray-700 rounded-xl p-6 mb-8 space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Product Name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="px-4 py-3 rounded-lg bg-gray-600 text-white placeholder-gray-400 border border-gray-500"
                    required
                  />
                  <input
                    type="number"
                    placeholder="Price"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="px-4 py-3 rounded-lg bg-gray-600 text-white placeholder-gray-400 border border-gray-500"
                    required
                  />
                </div>

                <input
                  type="text"
                  placeholder="Description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-gray-600 text-white placeholder-gray-400 border border-gray-500"
                  required
                />

                <div className="grid md:grid-cols-3 gap-4">
                  <input
                    type="text"
                    placeholder="Category (e.g., Electronics)"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="px-4 py-3 rounded-lg bg-gray-600 text-white placeholder-gray-400 border border-gray-500"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Image URL"
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    className="px-4 py-3 rounded-lg bg-gray-600 text-white placeholder-gray-400 border border-gray-500"
                  />
                  <input
                    type="number"
                    placeholder="Stock"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    className="px-4 py-3 rounded-lg bg-gray-600 text-white placeholder-gray-400 border border-gray-500"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold py-3 rounded-lg disabled:opacity-50"
                >
                  {updateMutation.isPending || createMutation.isPending
                    ? "Saving..."
                    : editingProduct
                    ? "Update Product"
                    : "Create Product"}
                </button>
              </form>
            )}

            {/* Products Table */}
            {productsLoading ? (
              <p className="text-gray-400">Loading products...</p>
            ) : products.length === 0 ? (
              <p className="text-gray-400">No products found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-gray-300">
                  <thead className="border-b border-gray-600">
                    <tr>
                      <th className="px-4 py-3 text-left">Name</th>
                      <th className="px-4 py-3 text-left">Category</th>
                      <th className="px-4 py-3 text-right">Price</th>
                      <th className="px-4 py-3 text-right">Stock</th>
                      <th className="px-4 py-3 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-600">
                    {products.map((product) => (
                      <tr key={product._id} className="hover:bg-gray-700 transition">
                        <td className="px-4 py-3 font-semibold">{product.name}</td>
                        <td className="px-4 py-3">{product.category}</td>
                        <td className="px-4 py-3 text-right font-bold text-yellow-400">₹{product.price}</td>
                        <td className="px-4 py-3 text-right">{product.stock || 0}</td>
                        <td className="px-4 py-3 text-center space-x-2">
                          <button
                            onClick={() => handleEdit(product)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(product._id)}
                            disabled={deleteMutation.isPending}
                            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded text-sm disabled:opacity-50"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === "orders" && (
          <div className="bg-gray-800 rounded-2xl p-8 shadow-2xl">
            <h2 className="text-3xl font-bold text-white mb-8">Order Management</h2>

            {ordersLoading ? (
              <p className="text-gray-400">Loading orders...</p>
            ) : orders.length === 0 ? (
              <p className="text-gray-400">No orders found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-gray-300">
                  <thead className="border-b border-gray-600">
                    <tr>
                      <th className="px-4 py-3 text-left">Order ID</th>
                      <th className="px-4 py-3 text-left">Customer</th>
                      <th className="px-4 py-3 text-right">Total</th>
                      <th className="px-4 py-3 text-left">Status</th>
                      <th className="px-4 py-3 text-left">Items</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-600">
                    {orders.map((order) => (
                      <tr key={order._id} className="hover:bg-gray-700 transition">
                        <td className="px-4 py-3 font-mono text-sm">{String(order._id).slice(-8)}</td>
                        <td className="px-4 py-3">{order.customer_name || order.customer_email || "N/A"}</td>
                        <td className="px-4 py-3 text-right font-bold text-yellow-400">₹{Number(order.total || 0).toFixed(2)}</td>
                        <td className="px-4 py-3">
                          <span className={`px-3 py-1 rounded text-sm font-semibold ${
                            order.status === "completed" ? "bg-green-900 text-green-300" : "bg-yellow-900 text-yellow-300"
                          }`}>
                            {order.status || "Pending"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm">{order.items?.length || 0} items</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
