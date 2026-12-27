import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getUserOrders } from "../../../services/orderService.js";
import EmptyState from "../../../components/common/EmptyState.jsx";
import Loader from "../../../components/common/Loader.jsx";
import "./Orders.css";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

function getOrderStatusClass(status) {
  switch (String(status || "").toUpperCase()) {
    case "ACCEPTED":
      return "accepted";
    case "NOT_ACCEPTED":
      return "not-accepted";
    case "PREPARING":
      return "preparing";
    case "ASSIGNED_TO_DELIVERY_PARTNER":
      return "assigned";
    case "OUT_FOR_DELIVERY":
      return "out-for-delivery";
    case "DELIVERED":
      return "delivered";
    default:
      return "unknown";
  }
}

function getPaymentStatusClass(status) {
  switch (status) {
    case "PAID":
      return "paid";
    case "PENDING":
      return "pending";
    case "FAILED":
      return "failed";
    default:
      return "unknown";
  }
}

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchParams] = useSearchParams();
  const paymentSucceeded = searchParams.get("payment") === "success";

  useEffect(() => {
    let active = true;
    getUserOrders()
      .then((response) => {
        if (!Array.isArray(response)) {
          throw new Error("The orders API returned an unexpected response.");
        }
        if (active) setOrders(response);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load orders.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="container orders-page">
      <header className="orders-heading">
        <p className="profile-eyebrow">Your account</p>
        <h1>Order history</h1>
      </header>

      {paymentSucceeded && (
        <p className="orders-success" role="status">
          Payment successful. Your order has been submitted.
        </p>
      )}

      {loading ? (
        <Loader label="Loading your orders..." />
      ) : error ? (
        <div className="orders-error" role="alert">{error}</div>
      ) : orders.length === 0 ? (
        <EmptyState
          title="No orders placed yet."
          message="Your orders will appear here after checkout."
        />
      ) : (
        <div className="orders-list">
          {orders.map((order, index) => {
            const orderItems = order.orderedItems || order.items || [];
            const status = String(
              order.orderStatus || order.status || "NOT_ACCEPTED",
            ).toUpperCase();
            const paymentStatus = String(
              order.paymentStatus || "PENDING",
            ).toUpperCase();

            return (
              <article
                className="order-card card-glass-maroon"
                key={order.id || order.orderId || index}
              >
                <div className="order-card-heading">
                  <div className="order-card-identity">
                    <span className="order-number">
                      Order {order.id || order.orderId || `#${index + 1}`}
                    </span>
                    {order.createdAt && (
                      <time dateTime={order.createdAt}>
                        {new Date(order.createdAt).toLocaleDateString()}
                      </time>
                    )}
                  </div>
                  <div className="order-card-badges">
                    <span className={`payment-badge ${getPaymentStatusClass(paymentStatus)}`}>
                      {paymentStatus}
                    </span>
                    <span className={`order-status ${getOrderStatusClass(status)}`}>
                      {status.replaceAll("_", " ")}
                    </span>
                  </div>
                </div>

                <ul className="order-items">
                  {orderItems.map((item, itemIndex) => (
                    <li key={item.id || item.foodId || `${item.name}-${itemIndex}`}>
                      <span>{item.name || "Food"} × {item.quantity || 1}</span>
                      <span className="tabular-nums">
                        {currency.format(
                          (Number(item.price) || 0) * (Number(item.quantity) || 1),
                        )}
                      </span>
                    </li>
                  ))}
                </ul>

                <p className="order-address">
                  <strong>Delivery address:</strong> {order.userAddress}
                </p>
                <div className="order-card-total">
                  <span>
                    {orderItems.length} item{orderItems.length === 1 ? "" : "s"}
                  </span>
                  <strong className="tabular-nums">
                    {currency.format(Number(order.amount ?? order.total) || 0)}
                  </strong>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
