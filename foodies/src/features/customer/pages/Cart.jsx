import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../../../context/CartContext.jsx";
import EmptyState from "../../../components/common/EmptyState.jsx";
import Loader from "../../../components/common/Loader.jsx";
import "./Cart.css";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

export default function Cart() {
  const navigate = useNavigate();
  const {
    items,
    removeFromCart,
    updateQuantity,
    subtotal,
    deliveryFee,
    total,
    loading,
    syncing,
  } = useCart();

  return (
    <main className="container cart-page">
      <header className="cart-page-heading">
        <p className="eyebrow">Your basket</p>
        <h1>Shopping Cart</h1>
      </header>

      {loading ? (
        <Loader label="Loading your cart..." />
      ) : items.length === 0 ? (
        <section className="cart-empty">
          <EmptyState
            title="Your cart is empty"
            message="Add something delicious from the menu to get started."
          />
          <Link className="cart-continue-button" to="/menu">Browse the menu</Link>
        </section>
      ) : (
        <div className="cart-layout">
          <section className="cart-items" aria-label="Cart items">
            {items.map((item) => {
              const id = item.id ?? item.foodId;
              return (
                <article className="cart-item" key={id}>
                  <img src={item.imageUrl || item.image} alt={item.name} />
                  <div className="cart-item-info">
                    <span className="food-category-pill">{item.category || "Food"}</span>
                    <h2>{item.name}</h2>
                    <p className="tabular-nums">
                      {currency.format(Number(item.price) || 0)} each
                    </p>
                  </div>
                  <div className="cart-quantity">
                    <button
                      type="button"
                      aria-label={`Decrease ${item.name} quantity`}
                      disabled={syncing}
                      onClick={() => updateQuantity(id, item.quantity - 1)}
                    >
                      −
                    </button>
                    <span className="tabular-nums">{item.quantity}</span>
                    <button
                      type="button"
                      aria-label={`Increase ${item.name} quantity`}
                      disabled={syncing}
                      onClick={() => updateQuantity(id, item.quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                  <strong className="cart-item-total tabular-nums">
                    {currency.format((Number(item.price) || 0) * item.quantity)}
                  </strong>
                  <button
                    className="cart-remove"
                    type="button"
                    disabled={syncing}
                    onClick={() => removeFromCart(id)}
                  >
                    Remove
                  </button>
                </article>
              );
            })}
            <Link className="cart-back-link" to="/menu">← Continue shopping</Link>
          </section>

          <aside className="cart-summary card-glass-maroon">
            <h2>Order summary</h2>
            <div className="cart-summary-line">
              <span>Subtotal</span>
              <span className="tabular-nums">{currency.format(subtotal)}</span>
            </div>
            <div className="cart-summary-line">
              <span>Delivery fee</span>
              <span className="tabular-nums">
                {deliveryFee ? currency.format(deliveryFee) : "Free"}
              </span>
            </div>
            <div className="cart-summary-total">
              <span>Total</span>
              <strong className="tabular-nums">{currency.format(total)}</strong>
            </div>
            <button
              className="cart-checkout-button"
              type="button"
              disabled={syncing}
              onClick={() => navigate("/checkout")}
            >
              Proceed to Checkout
            </button>
          </aside>
        </div>
      )}
    </main>
  );
}
