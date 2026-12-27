import { useCallback, useEffect, useRef, useState } from "react";
import { Plus, Trash2, Utensils } from "lucide-react";
import EmptyState from "../../../components/common/EmptyState.jsx";
import Loader from "../../../components/common/Loader.jsx";
import { useAuth } from "../../../context/AuthContext.jsx";
import { addFood, deleteFood, getAllFoods } from "../../../services/foodService.js";
import { getUniqueFoodCategories } from "../../../utils/foodCategories.js";
import "./ManageFoods.css";

const DEFAULT_CATEGORIES = [
  "Biryani",
  "Pizza",
  "Burgers",
  "Chinese",
  "South Indian",
  "Desserts",
  "Beverages",
];
const ADD_NEW_CATEGORY = "__add_new_category__";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

const emptyForm = (restaurantId = "") => ({
  restaurantId,
  name: "",
  price: "",
  category: "",
  description: "",
});

async function fetchFoodData(restaurantId) {
  const result = await getAllFoods();
  if (!Array.isArray(result)) {
    throw new Error("The food API returned an unexpected response.");
  }
  return {
    foods: restaurantId
      ? result.filter((food) => food.restaurantId === restaurantId)
      : [],
    categories: getUniqueFoodCategories(result, DEFAULT_CATEGORIES),
  };
}

export default function ManageFoods() {
  const { restaurantId, setRestaurantId } = useAuth();
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [form, setForm] = useState(() => emptyForm(restaurantId));
  const [newCategory, setNewCategory] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [loadedRestaurantId, setLoadedRestaurantId] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);
  const loading = Boolean(restaurantId && loadedRestaurantId !== restaurantId);

  useEffect(() => {
    let active = true;

    const loadFoods = async () => {
      try {
        const result = await fetchFoodData(restaurantId);
        if (active) {
          setFoods(result.foods);
          setCategories(result.categories);
          setError("");
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message || "Unable to load your dishes.");
        }
      } finally {
        if (active) setLoadedRestaurantId(restaurantId);
      }
    };
    loadFoods();

    return () => {
      active = false;
    };
  }, [restaurantId]);

  const refreshFoods = useCallback(async (id = restaurantId) => {
    const result = await fetchFoodData(id);
    setFoods(result.foods);
    setCategories(result.categories);
    return result.foods;
  }, [restaurantId]);

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleAddFood = async (event) => {
    event.preventDefault();
    setError("");
    const category =
      form.category === ADD_NEW_CATEGORY ? newCategory.trim() : form.category.trim();
    if (!category) {
      setError("Enter a category name.");
      return;
    }

    setSaving(true);
    try {
      const savedFood = await addFood(
        {
          ...form,
          category,
          restaurantId: restaurantId || form.restaurantId,
        },
        imageFile,
      );
      const resolvedRestaurantId = savedFood?.restaurantId || restaurantId;
      if (resolvedRestaurantId) {
        setRestaurantId(resolvedRestaurantId);
      }
      await refreshFoods(resolvedRestaurantId);
      setForm(emptyForm(resolvedRestaurantId));
      setNewCategory("");
      setImageFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setFormOpen(false);
    } catch (requestError) {
      setError(requestError.message || "Unable to add this dish.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteFood = async (food) => {
    setDeletingId(food.id);
    setError("");
    try {
      await deleteFood(food.id);
      await refreshFoods();
    } catch (requestError) {
      setError(requestError.message || "Unable to remove this dish.");
    } finally {
      setDeletingId("");
    }
  };

  return (
    <section className="manage-foods-page">
      <header className="restaurant-page-heading">
        <div>
          <p className="restaurant-eyebrow">Menu management</p>
          <h2>Manage Foods</h2>
          <p className="restaurant-page-description">
            Add dishes to your restaurant menu or remove unavailable items.
          </p>
        </div>
        <button
          className="restaurant-primary-button"
          type="button"
          aria-expanded={formOpen}
          onClick={() => setFormOpen((open) => !open)}
        >
          <Plus size={18} aria-hidden="true" />
          {formOpen ? "Close form" : "Add Food"}
        </button>
      </header>

      {!restaurantId && (
        <div className="manage-foods-notice" role="status">
          Your restaurant ID will be linked automatically when you add your first
          dish. Existing dishes can be managed after the ID is available from your
          restaurant orders or a saved session.
        </div>
      )}
      {error && <p className="manage-foods-error" role="alert">{error}</p>}

      {formOpen && (
        <form className="manage-food-form" onSubmit={handleAddFood}>
          <div className="manage-food-form-heading">
            <Utensils size={20} aria-hidden="true" />
            <h3>Add a dish</h3>
          </div>

          <label>
            <span>Restaurant ID</span>
            <input
              type="text"
              name="restaurantId"
              value={restaurantId || ""}
              placeholder="Assigned to your owner account"
              readOnly
            />
            <small>
              {restaurantId
                ? "Linked restaurant"
                : "The backend assigns the restaurant linked to your account."}
            </small>
          </label>

          <div className="manage-food-form-grid">
            <label>
              <span>Dish name</span>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleFormChange}
                required
              />
            </label>
            <label>
              <span>Price (INR)</span>
              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleFormChange}
                min="0.01"
                step="0.01"
                required
              />
            </label>
            <label>
              <span>Category</span>
              <select
                name="category"
                value={form.category}
                onChange={handleFormChange}
                required
              >
                <option value="" disabled>Select a category</option>
                {categories.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
                <option value={ADD_NEW_CATEGORY}>+ Add new category</option>
              </select>
            </label>
            {form.category === ADD_NEW_CATEGORY && (
              <label>
                <span>New category</span>
                <input
                  type="text"
                  value={newCategory}
                  onChange={(event) => setNewCategory(event.target.value)}
                  placeholder="Enter new category name..."
                  required
                />
              </label>
            )}
            <label className="manage-food-image-field">
              <span>Dish image</span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={(event) => setImageFile(event.target.files?.[0] || null)}
                required
              />
            </label>
          </div>

          <label>
            <span>Description</span>
            <textarea
              name="description"
              value={form.description}
              onChange={handleFormChange}
              rows={3}
              required
            />
          </label>

          <button className="restaurant-primary-button" type="submit" disabled={saving}>
            {saving ? "Saving dish..." : "Save dish"}
          </button>
        </form>
      )}

      {loading ? (
        <Loader label="Loading your dishes..." />
      ) : (!restaurantId || foods.length === 0) ? (
        <EmptyState
          title={restaurantId ? "No dishes available yet." : "Link your restaurant menu"}
          message={
            restaurantId
              ? "Add a dish to publish it on your restaurant menu."
              : "Add your first dish to link this account with its restaurant menu."
          }
        />
      ) : (
        <div className="manage-food-grid">
          {foods.map((food) => (
            <article className="manage-food-card" key={food.id}>
              <img src={food.imageUrl || food.image} alt={food.name} />
              <div className="manage-food-card-content">
                <span className="manage-food-category">{food.category || "Food"}</span>
                <h3>{food.name}</h3>
                <p>{food.description}</p>
                <div className="manage-food-card-footer">
                  <strong className="tabular-nums">
                    {currency.format(Number(food.price) || 0)}
                  </strong>
                  <button
                    className="manage-food-delete"
                    type="button"
                    onClick={() => handleDeleteFood(food)}
                    disabled={deletingId === food.id}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                    {deletingId === food.id ? "Removing..." : "Remove"}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
