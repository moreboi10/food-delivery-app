import { useEffect, useState } from "react";
import { adminOrderService } from "../../services/adminOrderService";
import { adminRestaurantService } from "../../services/adminRestaurantService";
import { adminUserService } from "../../services/adminUserService";

const activeOrderStatuses = new Set([
  "NOT_ACCEPTED",
  "ACCEPTED",
  "PREPARING",
  "ASSIGNED_TO_DELIVERY_PARTNER",
  "OUT_FOR_DELIVERY",
]);
const activeRestaurantStatuses = new Set(["OPEN", "BUSY"]);

const metricDefinitions = [
  { key: "paidRevenue", label: "Paid Revenue", accent: "var(--gold)", format: formatCurrency },
  { key: "activeOrders", label: "Active Orders", accent: "var(--amber)", format: formatCount },
  { key: "activeRestaurants", label: "Active Restaurants", accent: "var(--wine-400)", format: formatCount },
  { key: "registeredAccounts", label: "Registered Accounts", accent: "var(--gold)", format: formatCount },
];

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
}

function formatCount(value) {
  return new Intl.NumberFormat("en-IN").format(value);
}

function requireArray(response, resource) {
  if (!Array.isArray(response)) {
    throw new Error(`The ${resource} API returned an unexpected response.`);
  }
  return response;
}

function calculateMetrics(orders, restaurants, users) {
  const paidRevenue = orders
    .filter((order) => String(order.paymentStatus || "").toUpperCase() === "PAID")
    .reduce((total, order) => {
      const amount = Number(order.amount);
      if (!Number.isFinite(amount)) {
        throw new Error("The orders API returned an invalid order amount.");
      }
      return total + amount;
    }, 0);

  return {
    paidRevenue,
    activeOrders: orders.filter((order) =>
      activeOrderStatuses.has(String(order.orderStatus || "").toUpperCase()),
    ).length,
    activeRestaurants: restaurants.filter((restaurant) =>
      activeRestaurantStatuses.has(
        String(restaurant.restaurantStatus || restaurant.status || "").toUpperCase(),
      ),
    ).length,
    registeredAccounts: users.length,
    hasPlatformData: orders.length > 0 || restaurants.length > 0 || users.length > 0,
  };
}

const AdminDashboard = () => {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    Promise.all([
      adminOrderService.getAllOrders(),
      adminRestaurantService.getAllRestaurants(),
      adminUserService.getAllUsers(),
    ])
      .then(([orderResponse, restaurantResponse, userResponse]) => {
        const orders = requireArray(orderResponse, "orders");
        const restaurants = requireArray(restaurantResponse, "restaurants");
        const users = requireArray(userResponse, "users");
        const result = calculateMetrics(orders, restaurants, users);
        if (active) {
          setMetrics(result);
          setError("");
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || "Unable to load dashboard metrics.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="space-y-6">
      <header>
        <p className="text-sm font-medium text-gold">Overview</p>
        <h1 className="mt-1 font-display text-4xl font-semibold text-white">Dashboard</h1>
        <p className="mt-1 text-sm text-white/70">
          A snapshot of your delivery platform.
        </p>
      </header>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-300/25 bg-red-950/40 px-4 py-3 text-sm text-red-200"
        >
          {error}
        </p>
      )}

      {loading ? (
        <p role="status" className="text-sm text-white/65">
          Loading dashboard metrics...
        </p>
      ) : metrics && (
        <>
          {!metrics.hasPlatformData && (
            <p
              role="status"
              className="rounded-lg border border-wine-500/35 bg-wine-700 px-4 py-3 text-sm text-white/70"
            >
              No platform data yet. Metrics will update as users, restaurants,
              and orders are added.
            </p>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {metricDefinitions.map(({ key, label, accent, format }) => (
              <article
                key={key}
                className="rounded-xl border border-wine-500/35 border-l-4 bg-wine-700 p-5"
                style={{ borderLeftColor: accent }}
              >
                <h2 className="font-sans text-sm font-medium text-white/65">{label}</h2>
                <p className="mt-3 text-3xl font-bold tabular-nums text-white">
                  {format(metrics[key])}
                </p>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
};

export default AdminDashboard;
