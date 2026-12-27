import { useState } from "react";
import { Store } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext.jsx";
import RestaurantOpenStatusBadge from "../../../components/restaurant/RestaurantOpenStatusBadge.jsx";
import { createRestaurant } from "../../../services/restaurantService.js";
import { formatTime12h, generateTimeSlots } from "../../../utils/timeUtils.js";
import "../../auth/pages/AuthPages.css";
import "./RestaurantSetup.css";

const TIME_SLOTS = generateTimeSlots(30);
const BUSINESS_HOUR_PRESETS = [
  { label: "9 AM – 10 PM", openTime: "09:00", closeTime: "22:00" },
  { label: "11 AM – 11 PM", openTime: "11:00", closeTime: "23:00" },
  { label: "6 PM – 2 AM", openTime: "18:00", closeTime: "02:00" },
  { label: "24 Hours", openTime: "00:00", closeTime: "00:00" },
];

const initialForm = (email) => ({
  name: "",
  email,
  contact: "",
  address: "",
  restaurantStatus: "OPEN",
  description: "",
  openTime: "09:00",
  closeTime: "22:00",
});

function getHoursSummary(openTime, closeTime) {
  const [openHour, openMinute] = openTime.split(":").map(Number);
  const [closeHour, closeMinute] = closeTime.split(":").map(Number);
  const openMinutes = openHour * 60 + openMinute;
  const closeMinutes = closeHour * 60 + closeMinute;

  if (openMinutes === closeMinutes) return "Open 24 hrs";
  if (closeMinutes < openMinutes) return "Open overnight";

  const duration = (closeMinutes - openMinutes) / 60;
  const formattedDuration = Number.isInteger(duration) ? duration : duration.toFixed(1);
  return `Open ${formattedDuration} hrs`;
}

export default function RestaurantSetup() {
  const { email, setRestaurantId } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(() => initialForm(email));
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const contactText = form.contact.trim();
    const contact = Number(contactText);
    if (!/^\d{10}$/.test(contactText) || !Number.isSafeInteger(contact)) {
      setError("Enter a valid 10-digit business contact number.");
      return;
    }

    setLoading(true);
    try {
      const restaurant = await createRestaurant({ ...form, contact });
      const restaurantId = restaurant?.restaurantId || restaurant?.id;
      if (!restaurantId) {
        throw new Error("The restaurant was created, but its ID was not returned.");
      }

      setRestaurantId(restaurantId);
      navigate("/restaurant/dashboard", { replace: true });
    } catch (requestError) {
      setError(requestError.message || "Unable to set up your restaurant.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page restaurant-setup-page bg-radial-glow">
      <section
        className="auth-card auth-card-register restaurant-setup-card card-glass-maroon"
        aria-labelledby="restaurant-setup-title"
      >
        <div className="restaurant-setup-badge">Step 2 of 2: Set up your restaurant</div>
        <div className="restaurant-setup-icon">
          <Store size={26} aria-hidden="true" />
        </div>
        <h1 id="restaurant-setup-title" className="auth-title">
          Restaurant profile
        </h1>
        <p className="auth-subtitle">
          Add your business details to start managing your restaurant.
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="auth-field">
            <span>Restaurant Name</span>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              autoComplete="organization"
              required
            />
          </label>
          <label className="auth-field">
            <span>Restaurant Email</span>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </label>
          <label className="auth-field">
            <span>Business Contact</span>
            <input
              type="tel"
              name="contact"
              value={form.contact}
              onChange={handleChange}
              autoComplete="tel"
              inputMode="numeric"
              pattern="[0-9]{10}"
              minLength={10}
              maxLength={10}
              placeholder="9876543210"
              required
            />
          </label>
          <label className="auth-field">
            <span>Full Address</span>
            <input
              type="text"
              name="address"
              value={form.address}
              onChange={handleChange}
              autoComplete="street-address"
              required
            />
          </label>
          <label className="auth-field">
            <span>Short Description</span>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              required
            />
          </label>
          <section className="business-hours-section" aria-labelledby="business-hours-title">
            <div className="business-hours-heading">
              <h2 id="business-hours-title">Business Hours</h2>
              <p>Choose your usual opening and closing times.</p>
            </div>
            <div className="business-hours-presets" aria-label="Business hour presets">
              {BUSINESS_HOUR_PRESETS.map((preset) => {
                const active =
                  form.openTime === preset.openTime &&
                  form.closeTime === preset.closeTime;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    className={`business-hours-preset${active ? " active" : ""}`}
                    aria-pressed={active}
                    onClick={() =>
                      setForm((current) => ({
                        ...current,
                        openTime: preset.openTime,
                        closeTime: preset.closeTime,
                      }))
                    }
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
            <div className="business-hours-times">
              <label className="auth-field">
                <span>Open Time</span>
                <select
                  name="openTime"
                  value={form.openTime}
                  onChange={handleChange}
                  required
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot.value} value={slot.value}>{slot.label}</option>
                  ))}
                </select>
              </label>
              <label className="auth-field">
                <span>Close Time</span>
                <select
                  name="closeTime"
                  value={form.closeTime}
                  onChange={handleChange}
                  required
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot.value} value={slot.value}>{slot.label}</option>
                  ))}
                </select>
              </label>
            </div>
            <p className="business-hours-summary">
              {getHoursSummary(form.openTime, form.closeTime)}
              <span aria-hidden="true"> · </span>
              {formatTime12h(form.openTime)} – {formatTime12h(form.closeTime)}
            </p>
            <RestaurantOpenStatusBadge
              openTime={form.openTime}
              closeTime={form.closeTime}
            />
          </section>
          <label className="auth-field">
            <span>Restaurant Status</span>
            <select
              name="restaurantStatus"
              value={form.restaurantStatus}
              onChange={handleChange}
              required
            >
              <option value="OPEN">Open</option>
              <option value="CLOSED">Closed</option>
            </select>
          </label>
          {error && <div className="auth-error" role="alert">{error}</div>}
          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? "Saving restaurant..." : "Complete setup"}
          </button>
        </form>
      </section>
    </main>
  );
}
