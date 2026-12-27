import { useCallback, useEffect, useMemo, useState } from "react";
import EmptyState from "../../../components/common/EmptyState.jsx";
import Loader from "../../../components/common/Loader.jsx";
import { useAuth } from "../../../context/AuthContext.jsx";
import {
  deleteOrder,
  getAllOrders,
  getRestaurantOrders,
  updateOrderStatus,
} from "../../../services/orderService.js";
import "./RestaurantOrders.css";

const ORDER_FILTERS = [
  { value: "ALL", label: "All" },
  { value: "NOT_ACCEPTED", label: "Not accepted" },
  { value: "ACCEPTED", label: "Accepted" },
  { value: "PREPARING", label: "Preparing" },
  { value: "OUT_FOR_DELIVERY", label: "Out for delivery" },
  { value: "DELIVERED", label: "Delivered" },
];

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

async function fetchOrders(restaurantId) {
  const result = restaurantId
    ? await getRestaurantOrders(restaurantId)
    : await getAllOrders();
  if (!Array.isArray(result)) {
    throw new Error("The orders API returned an unexpected response.");
  }
  return result;
}

function getStatusClass(status) {
  switch (status) {
    case "NOT_ACCEPTED":
      return "restaurant-status-pending";
    case "ACCEPTED":
    case "ASSIGNED_TO_DELIVERY_PARTNER":
      return "restaurant-status-active";
    case "PREPARING":
    case "OUT_FOR_DELIVERY":
      return "restaurant-status-processing";
    case "DELIVERED":
      return "restaurant-status-delivered";
    default:
      return "restaurant-status-unknown";
  }
}

function getOrderActions(status) {
  switch (status) {
    case "NOT_ACCEPTED":
      return [
        { label: "Accept", nextStatus: "ACCEPTED", className: "accept" },
        { label: "Reject", reject: true, className: "reject" },
      ];
    case "ACCEPTED":
      return [{ label: "Start Preparing", nextStatus: "PREPARING" }];
    case "PREPARING":
      return [{ label: "Out for Delivery", nextStatus: "OUT_FOR_DELIVERY" }];
    case "OUT_FOR_DELIVERY":
      return [{ label: "Mark Delivered", nextStatus: "DELIVERED" }];
    default:
      return [];
  }
}

export default function RestaurantOrders() {
  const { restaurantId, setRestaurantId } = useAuth();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [actionOrderId, setActionOrderId] = useState("");
  const [error, setError] = useState("");

  const refreshOrders = useCallback(async () => {
    try {
      setOrders(await fetchOrders(restaurantId));
      setError("");
    } catch (requestError) {
      setError(requestError.message || "Unable to load restaurant orders.");
    } finally {
      setLoading(false);
    }
  }, [restaurantId]);

  useEffect(() => {
    let active = true;
    const loadOrders = async () => {
      try {
        const result = await fetchOrders(restaurantId);
        if (active) {
          setOrders(result);
          if (!restaurantId && result[0]?.restaurantId) {
            setRestaurantId(result[0].restaurantId);
          }
          setError("");
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message || "Unable to load restaurant orders.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };
    loadOrders();

    return () => {
      active = false;
    };
  }, [restaurantId, setRestaurantId]);

  const visibleOrders = useMemo(
    () =>
      filter === "ALL"
        ? orders
        : orders.filter((order) => order.orderStatus === filter),
    [filter, orders],
  );

  const handleAction = async (order, action) => {
    setActionOrderId(order.id);
    setError("");
    try {
      if (action.reject) {
        await deleteOrder(order.id);
      } else {
        await updateOrderStatus(order.id, action.nextStatus);
      }
      await refreshOrders();
    } catch (requestError) {
      setError(requestError.message || "Unable to update this order.");
    } finally {
      setActionOrderId("");
    }
  };

  return (
    <main className="container restaurant-orders-page">
      <header className="restaurant-orders-heading">
        <p className="eyebrow">Restaurant workspace</p>
        <h1>Incoming orders</h1>
      </header>

      <nav className="restaurant-order-filters" aria-label="Filter orders">
        {ORDER_FILTERS.map((tab) => (
          <button
            key={tab.value}
            className={filter === tab.value ? "active" : ""}
            type="button"
            aria-pressed={filter === tab.value}
            onClick={() => setFilter(tab.value)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {error && <p className="restaurant-orders-error" role="alert">{error}</p>}

      {loading ? (
        <Loader label="Loading orders..." />
      ) : visibleOrders.length === 0 ? (
        <EmptyState
          title={filter === "ALL" ? "No orders placed yet." : "No orders in this status"}
          message={
            filter === "ALL"
              ? "Incoming orders will appear here."
              : "Orders matching this filter will appear here."
          }
        />
      ) : (
        <section className="restaurant-order-list" aria-label="Orders">
          {visibleOrders.map((order) => {
            const status = String(order.orderStatus || "UNKNOWN").toUpperCase();
            const items = order.orderedItems || [];
            const actions = getOrderActions(status);

            return (
              <article className="restaurant-order-card" key={order.id}>
                <header className="restaurant-order-card-heading">
                  <div>
                    <span className="restaurant-order-id">
                      Order #{order.id}
                    </span>
                  </div>
                  <span className={`restaurant-order-status ${getStatusClass(status)}`}>
                    {status.replaceAll("_", " ")}
                  </span>
                </header>

                <section className="restaurant-order-customer" aria-label="Customer details">
                  <p><strong>Email:</strong> {order.email || "Not provided"}</p>
                  <p><strong>Phone:</strong> {order.phoneNumber || "Not provided"}</p>
                  <p><strong>Address:</strong> {order.userAddress || "Not provided"}</p>
                </section>

                <ul className="restaurant-order-items">
                  {items.map((item, index) => (
                    <li key={item.foodId || `${item.name}-${index}`}>
                      <span>{item.name || "Food"} × {item.quantity || 1}</span>
                      <span className="tabular-nums">
                        {currency.format(
                          (Number(item.price) || 0) * (Number(item.quantity) || 1),
                        )}
                      </span>
                    </li>
                  ))}
                </ul>

                <footer className="restaurant-order-card-footer">
                  <strong className="tabular-nums">
                    Total: {currency.format(Number(order.amount) || 0)}
                  </strong>
                  {actions.length > 0 && (
                    <div className="restaurant-order-actions">
                      {actions.map((action) => (
                        <button
                          key={action.label}
                          className={action.className || ""}
                          type="button"
                          disabled={actionOrderId === order.id}
                          onClick={() => handleAction(order, action)}
                        >
                          {actionOrderId === order.id ? "Updating..." : action.label}
                        </button>
                      ))}
                    </div>
                  )}
                </footer>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
