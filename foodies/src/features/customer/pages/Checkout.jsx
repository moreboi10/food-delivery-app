import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import EmptyState from "../../../components/common/EmptyState.jsx";
import Loader from "../../../components/common/Loader.jsx";
import { useAuth } from "../../../context/AuthContext.jsx";
import { useCart } from "../../../context/CartContext.jsx";
import {
  createOrderWithPayment,
  verifyPayment,
} from "../../../services/orderService.js";
import "./Checkout.css";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

export default function Checkout() {
  const { email } = useAuth();
  const {
    items,
    totalItems,
    subtotal,
    deliveryFee,
    total,
    loading,
    syncing,
    refreshCart,
  } = useCart();
  const navigate = useNavigate();
  const [userAddress, setUserAddress] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const trimmedAddress = userAddress.trim();
    if (trimmedAddress.length < 5 || trimmedAddress.length > 100) {
      setError("Delivery address must be between 5 and 100 characters.");
      return;
    }
    if (!/^\d{10}$/.test(phoneNumber)) {
      setError("Phone number must contain exactly 10 digits.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || "")) {
      setError("Enter a valid email address.");
      return;
    }

    const restaurantIds = [
      ...new Set(items.map((item) => item.restaurantId).filter(Boolean)),
    ];
    if (restaurantIds.length !== 1) {
      setError("Your cart must contain food from one restaurant.");
      return;
    }

    const orderRequest = {
      restaurantId: restaurantIds[0],
      userAddress: trimmedAddress,
      phoneNumber,
      email,
      orderedItems: items.map((item) => ({
        foodId: item.foodId ?? item.id,
        name: item.name,
        price: item.price,
        category: item.category,
        description: item.description,
        imageUrl: item.imageUrl || item.image || "",
        quantity: item.quantity,
      })),
      amount: total,
    };

    setSubmitting(true);
    try {
      const order = await createOrderWithPayment(orderRequest);
      if (typeof window.Razorpay !== "function") {
        throw new Error("The Razorpay checkout script is unavailable.");
      }

      const key = order.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID;
      if (!key) {
        throw new Error("Razorpay is not configured for this application.");
      }
      if (!order.razorpayOrderId) {
        throw new Error("The order response did not include a Razorpay order ID.");
      }

      const amount = Math.round(Number(order.amount) * 100);
      if (!Number.isSafeInteger(amount) || amount <= 0) {
        throw new Error("The order response contains an invalid payment amount.");
      }

      const checkout = new window.Razorpay({
        key,
        amount,
        currency: "INR",
        order_id: order.razorpayOrderId,
        name: "Foodies",
        description: "Food delivery order",
        prefill: { email, contact: phoneNumber },
        theme: { color: "#FFC653" },
        handler: async (payment) => {
          try {
            await verifyPayment({
              razorpayOrderId:
                payment.razorpay_order_id || order.razorpayOrderId,
              razorpayPaymentId: payment.razorpay_payment_id,
              razorpaySignature: payment.razorpay_signature,
            });
          } catch (verificationError) {
            setError(
              verificationError.message ||
                "Unable to verify your payment. Please contact support before retrying.",
            );
            setSubmitting(false);
            return;
          }

          try {
            await refreshCart();
          } catch (refreshError) {
            setError(
              `Payment was verified, but the cart could not be refreshed. ${refreshError.message || ""}`,
            );
          }
          navigate("/orders?payment=success", { replace: true });
          setSubmitting(false);
        },
        modal: {
          ondismiss: () => {
            toast.info(
              "Your cart and pending order are saved. You can return to checkout to finish payment.",
            );
            setSubmitting(false);
          },
        },
      });

      checkout.on("payment.failed", (payment) => {
        setError(
          payment.error?.description || "Payment failed. Your cart is still saved.",
        );
        setSubmitting(false);
      });
      checkout.open();
    } catch (requestError) {
      setError(
        requestError.message || "Unable to start payment. Please try again.",
      );
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="container checkout-page">
        <Loader label="Loading your cart..." />
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="container checkout-page">
        <EmptyState
          title="Your cart is empty"
          message="Add something delicious before checking out."
        />
        <Link className="checkout-back-link" to="/menu">Browse the menu</Link>
      </main>
    );
  }

  return (
    <main className="container checkout-page">
      <header className="checkout-heading">
        <p className="eyebrow">Almost there</p>
        <h1>Checkout</h1>
      </header>

      <div className="checkout-layout">
        <form className="checkout-card checkout-form" onSubmit={handleSubmit}>
          <section aria-labelledby="delivery-title">
            <h2 id="delivery-title">Delivery details</h2>
            <label className="checkout-field" htmlFor="userAddress">
              <span>Delivery address</span>
              <textarea
                id="userAddress"
                name="userAddress"
                value={userAddress}
                onChange={(event) => setUserAddress(event.target.value)}
                minLength={5}
                maxLength={100}
                required
                rows={3}
                autoComplete="street-address"
                placeholder="Enter your complete delivery address"
              />
              <small>{userAddress.length}/100 characters</small>
            </label>

            <label className="checkout-field" htmlFor="phoneNumber">
              <span>Phone number</span>
              <input
                id="phoneNumber"
                name="phoneNumber"
                type="tel"
                value={phoneNumber}
                onChange={(event) => setPhoneNumber(event.target.value)}
                inputMode="numeric"
                pattern="[0-9]{10}"
                minLength={10}
                maxLength={10}
                title="Enter exactly 10 digits."
                required
                autoComplete="tel"
                placeholder="10-digit phone number"
              />
            </label>

            <label className="checkout-field" htmlFor="email">
              <span>Email address</span>
              <input
                id="email"
                name="email"
                type="email"
                value={email || ""}
                readOnly
                required
                autoComplete="email"
              />
            </label>
          </section>

          <section className="checkout-payment" aria-labelledby="payment-title">
            <h2 id="payment-title">Secure payment</h2>
            <p>Complete your order using Razorpay’s secure checkout.</p>
          </section>

          {error && <p className="checkout-error" role="alert">{error}</p>}

          <button
            className="checkout-submit"
            type="submit"
            disabled={submitting || syncing || totalItems === 0}
          >
            {submitting ? "Waiting for payment..." : "Pay & Place Order"}
          </button>
        </form>

        <aside className="checkout-card checkout-summary card-glass-maroon" aria-label="Order summary">
          <h2>Order summary</h2>
          <ul className="checkout-items">
            {items.map((item) => (
              <li key={item.id ?? item.foodId}>
                <span>{item.name} × {item.quantity}</span>
                <strong className="tabular-nums">
                  {currency.format((Number(item.price) || 0) * item.quantity)}
                </strong>
              </li>
            ))}
          </ul>
          <div className="checkout-summary-line">
            <span>Subtotal</span>
            <span className="tabular-nums">{currency.format(subtotal)}</span>
          </div>
          <div className="checkout-summary-line">
            <span>Delivery fee</span>
            <span className="tabular-nums">
              {deliveryFee ? currency.format(deliveryFee) : "Free"}
            </span>
          </div>
          <div className="checkout-summary-total">
            <span>Total</span>
            <strong className="tabular-nums">{currency.format(total)}</strong>
          </div>
          <Link className="checkout-back-link" to="/cart">Return to cart</Link>
        </aside>
      </div>
    </main>
  );
}
