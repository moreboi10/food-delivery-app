import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import FoodFilter from "../../../components/food/FoodFilter.jsx";
import FoodGrid from "../../../components/food/FoodGrid.jsx";
import { getAllFoods } from "../../../services/foodService.js";
import { getUniqueFoodCategories } from "../../../utils/foodCategories.js";

export default function FoodMenu() {
  const [foods, setFoods] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get("category") || "All";
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const searchText = searchParams.get("search") || "";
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

  const handleCategoryChange = (nextCategory) => {
    const nextParams = new URLSearchParams(searchParams);
    if (nextCategory === "All") {
      nextParams.delete("category");
    } else {
      nextParams.set("category", nextCategory);
    }
    setSearchParams(nextParams);
  };

  const handleSearchChange = (value) => {
    const nextParams = new URLSearchParams(searchParams);
    if (value) {
      nextParams.set("search", value);
    } else {
      nextParams.delete("search");
    }
    setSearchParams(nextParams, { replace: true });
  };

  return (
    <main className="container py-4">
      <h1 className="mb-1">Our Menu</h1>
      <p className="text-muted">Browse dishes and find your next favourite.</p>
      <FoodFilter
        category={category}
        setCategory={handleCategoryChange}
        categories={categories}
        searchText={searchText}
        onSearchChange={handleSearchChange}
      />
      <FoodGrid
        foods={foods}
        category={category}
        searchText={searchText}
        loading={loading}
        error={error}
      />
    </main>
  );
}
