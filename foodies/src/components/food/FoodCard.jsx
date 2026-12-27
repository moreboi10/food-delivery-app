import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext.jsx";
import GoldButton from "../ui/GoldButton.jsx";
import SpotlightCard from "../ui/SpotlightCard.jsx";
import "./FoodCard.css";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

export default function FoodCard({ food }) {
  const { addToCart, items } = useCart();
  const foodId = food.id ?? food.foodId;
  const quantity =
    items.find((item) => String(item.id) === String(foodId))?.quantity || 0;

  return (
    <SpotlightCard className="food-card">
      <Link to={`/food/${foodId}`}>
        <img
          className="food-card-image"
          src={food.imageUrl || food.image}
          alt={food.name}
          loading="lazy"
        />
      </Link>
      <div className="food-card-content">
        <span className="food-category-pill">{food.category || "Food"}</span>
        <h3 className="food-card-title">
          <Link to={`/food/${foodId}`}>{food.name}</Link>
        </h3>
        <p className="food-card-description">{food.description}</p>
        <div className="food-card-footer">
          <span className="food-card-price tabular-nums">{currency.format(Number(food.price) || 0)}</span>
          <GoldButton
            className="food-add-button"
            type="button"
            onClick={() => addToCart(food)}
          >
            {quantity > 0 ? `Add another · ${quantity} in cart` : "Add to Cart"}
          </GoldButton>
        </div>
      </div>
    </SpotlightCard>
  );
}
