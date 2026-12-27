import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import FoodFilter from "../../../components/food/FoodFilter.jsx";
import FoodGrid from "../../../components/food/FoodGrid.jsx";
import HeroBanner from "../../../components/common/HeroBanner.jsx";
import { getAllFoods } from "../../../services/foodService.js";
import { getUniqueFoodCategories } from "../../../utils/foodCategories.js";

export default function Home() {
  const navigate = useNavigate();
  const [foods, setFoods] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const categories = useMemo(() => getUniqueFoodCategories(foods), [foods]);

  useEffect(() => {
    let active = true;
    getAllFoods()
      .then((response) => {
        if (!Array.isArray(response)) {
          throw new Error("The food API returned an unexpected response.");
        }
        if (active) setFoods(response);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load food.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleCategorySelect = (category) => {
    navigate(`/menu?category=${encodeURIComponent(category)}`);
  };

  return (
    <div className="container home-page">
      <HeroBanner featuredFood={foods[0]} />
      <section className="home-featured" aria-labelledby="featured-food-title">
        <p className="eyebrow">From local kitchens</p>
        <h2 id="featured-food-title">Featured favourites</h2>
        <FoodFilter
          category="All"
          setCategory={handleCategorySelect}
          categories={categories}
          searchText={searchText}
          onSearchChange={setSearchText}
        />
        <FoodGrid
          foods={foods}
          category="All"
          searchText={searchText}
          loading={loading}
          error={error}
          limit={8}
        />
      </section>
    </div>
  );
}
