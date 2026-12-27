import EmptyState from "../common/EmptyState.jsx";
import Loader from "../common/Loader.jsx";
import FoodCard from "./FoodCard.jsx";
import "./FoodGrid.css";

export default function FoodGrid({
  foods = [],
  category = "All",
  searchText = "",
  loading = false,
  error = "",
  limit,
}) {
  const query = searchText.trim().toLowerCase();
  const filteredFoods = foods.filter((food) => {
    const matchesCategory =
      category === "All" ||
      (food.category || "").trim().toLowerCase() === category.trim().toLowerCase();
    const matchesSearch = `${food.name || ""} ${food.description || ""}`
      .toLowerCase()
      .includes(query);
    return matchesCategory && matchesSearch;
  });
  const visibleFoods = limit ? filteredFoods.slice(0, limit) : filteredFoods;

  if (loading) return <Loader label="Loading menu..." />;
  if (error) {
    return <EmptyState title="Menu unavailable" message={error} />;
  }
  if (!foods.length) {
    return (
      <EmptyState
        title="No dishes available yet."
        message="New dishes will appear here as restaurants add them."
      />
    );
  }
  if (!visibleFoods.length) {
    return (
      <EmptyState
        title="No dishes found"
        message="Try a different search or category."
      />
    );
  }

  return (
    <div className="food-grid-list">
      {visibleFoods.map((food) => (
        <FoodCard key={food.id || food.foodId} food={food} />
      ))}
    </div>
  );
}
