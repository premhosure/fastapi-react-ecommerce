export function Orders() {
  const orders = [
    {
      id: "ORD-001",
      date: "2024-02-15",
      total: "₹2,499",
      status: "Delivered",
    },
    {
      id: "ORD-002",
      date: "2024-02-10",
      total: "₹1,299",
      status: "Shipped",
    },
    {
      id: "ORD-003",
      date: "2024-02-05",
      total: "₹3,999",
      status: "Processing",
    },
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case "Delivered":
        return "bg-green-100 text-green-700";
      case "Shipped":
        return "bg-blue-100 text-blue-700";
      case "Processing":
        return "bg-yellow-100 text-yellow-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <section className="container mx-auto px-4 py-20">
      <h1 className="text-3xl font-bold mb-8">My Orders</h1>

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-600 text-lg">No orders yet</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white shadow-md rounded-lg p-6 flex items-center justify-between"
            >
              <div>
                <h3 className="font-bold text-lg">{order.id}</h3>
                <p className="text-gray-600 text-sm">{order.date}</p>
              </div>

              <div className="text-right">
                <p className="font-bold text-xl text-yellow-600">{order.total}</p>
                <span
                  className={`inline-block mt-2 px-3 py-1 text-sm font-semibold rounded ${getStatusColor(
                    order.status
                  )}`}
                >
                  {order.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
