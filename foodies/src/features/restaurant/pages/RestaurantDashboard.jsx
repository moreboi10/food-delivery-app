import { useEffect, useMemo, useState } from "react";
import { ClipboardList, CookingPot, PackageCheck, Utensils } from "lucide-react";
import { Link } from "react-router-dom";
import EmptyState from "../../../components/common/EmptyState.jsx";
import Loader from "../../../components/common/Loader.jsx";
import RestaurantOpenStatusBadge from "../../../components/restaurant/RestaurantOpenStatusBadge.jsx";
import { useAuth } from "../../../context/AuthContext.jsx";
import { getAllFoods } from "../../../services/foodService.js";
import { getMyRestaurant } from "../../../services/restaurantService.js";
import {
  getAllOrders,
  getRestaurantOrders,
} from "../../../services/orderService.js";
import "./RestaurantDashboard.css";

async function loadRestaurantData(restaurantId) {
  const [foodResponse, orderResponse] = await Promise.all([
    getAllFoods(),
    restaurantId ? getRestaurantOrders(restaurantId) : getAllOrders(),
  ]);
  if (!Array.isArray(foodResponse) || !Array.isArray(orderResponse)) {
    throw new Error("The restaurant API returned an unexpected response.");
  }
  return { foods: foodResponse, orders: orderResponse };
}

export default function RestaurantDashboard() {
  const { restaurantId, setRestaurantId } = useAuth();
  const [foods, setFoods] = useState([]);
  const [orders, setOrders] = useState([]);
  const [restaurantProfile, setRestaurantProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const result = await loadRestaurantData(restaurantId);
        if (active) {
          setFoods(result.foods);
          setOrders(result.orders);
          if (!restaurantId && result.orders[0]?.restaurantId) {
            setRestaurantId(result.orders[0].restaurantId);
          }
          setError("");
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message || "Unable to load restaurant metrics.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();

    return () => {
      active = false;
    };
  }, [restaurantId, setRestaurantId]);

  useEffect(() => {
    let active = true;
    if (!restaurantId) return undefined;

    getMyRestaurant(restaurantId)
      .then((response) => {
        if (!active) return;
        const restaurants = Array.isArray(response) ? response : [response];
        const profile =
          restaurants.find((item) => item?.restaurantId === restaurantId) ||
          restaurants[0];
        setRestaurantProfile({
          restaurantId,
          restaurant: profile || null,
          error: profile ? "" : "Restaurant profile details were not returned.",
        });
      })
      .catch((requestError) => {
        if (active) {
          setRestaurantProfile({
            restaurantId,
            restaurant: null,
            error: requestError.message || "Unable to load restaurant business hours.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [restaurantId]);

  const stats = useMemo(() => {
    const restaurantFoods = restaurantId
      ? foods.filter((food) => food.restaurantId === restaurantId)
      : [];
    return [
      {
        label: "Total Dishes",
        value: restaurantFoods.length,
        Icon: Utensils,
      },
      {
        label: "Pending Orders",
        value: orders.filter((order) => order.orderStatus === "NOT_ACCEPTED").length,
        Icon: ClipboardList,
      },
      {
        label: "Accepted Orders",
        value: orders.filter((order) => order.orderStatus === "ACCEPTED").length,
        Icon: CookingPot,
      },
      {
        label: "Delivered Orders",
        value: orders.filter((order) => order.orderStatus === "DELIVERED").length,
        Icon: PackageCheck,
      },
    ];
  }, [foods, orders, restaurantId]);
  const currentRestaurantProfile =
    restaurantProfile?.restaurantId === restaurantId ? restaurantProfile : null;

  return (
    <section className="restaurant-dashboard">
      <header className="restaurant-page-heading">
        <div>
          <p className="restaurant-eyebrow">Overview</p>
          <h2>Dashboard</h2>
          <p className="restaurant-page-description">
            Track your menu and order activity at a glance.
          </p>
        </div>
        <div className="restaurant-dashboard-heading-actions">
          {currentRestaurantProfile?.restaurant && (
            <RestaurantOpenStatusBadge
              openTime={currentRestaurantProfile.restaurant.openTime}
              closeTime={currentRestaurantProfile.restaurant.closeTime}
            />
          )}
          <Link className="restaurant-primary-link" to="/restaurant/foods">
            Manage foods
          </Link>
        </div>
      </header>

      {error && <p className="restaurant-page-error" role="alert">{error}</p>}
      {currentRestaurantProfile?.error && (
        <p className="restaurant-page-error" role="alert">
          {currentRestaurantProfile.error}
        </p>
      )}
      {loading ? (
        <Loader label="Loading dashboard..." />
      ) : (
        <>
          {!restaurantId && (
            <EmptyState
              title="Restaurant ID not linked"
              message="Your order activity is loaded, but dish totals become available after a restaurant ID is linked. Add a dish to link it automatically."
            />
          )}
          <div className="restaurant-kpi-grid">
            {stats.map(({ label, value, Icon }) => (
              <article className="restaurant-kpi-card" key={label}>
                <span className="restaurant-kpi-icon">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <span className="restaurant-kpi-label">{label}</span>
                <strong className="restaurant-kpi-value tabular-nums">{value}</strong>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
