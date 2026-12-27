import { useEffect, useMemo, useState } from "react";
import { LoaderCircle, Plus, Search, Trash2, X } from "lucide-react";
import { adminRestaurantService } from "../../services/adminRestaurantService";

function getRestaurants(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.content)) return response.content;
  if (Array.isArray(response?.data?.content)) return response.data.content;
  throw new Error("The restaurants API returned an unexpected response.");
}

function getStatus(restaurant) {
  return String(restaurant.restaurantStatus || restaurant.status || "UNKNOWN")
    .replace(/^STATUS_/, "")
    .replaceAll("_", " ");
}

function statusClass(status) {
  const normalized = status.toUpperCase();
  if (["OPEN", "ACTIVE", "BUSY"].includes(normalized)) {
    return "bg-emerald-500/15 text-emerald-200";
  }
  if (["PENDING"].includes(normalized)) return "bg-gold/15 text-gold";
  if (["SUSPENDED", "PERMANENTLY CLOSED", "TEMPORARILY CLOSED"].includes(normalized)) {
    return "bg-red-500/15 text-red-200";
  }
  return "bg-white/10 text-white/65";
}

const emptyForm = {
  name: "",
  email: "",
  contact: "",
  address: "",
  restaurantStatus: "CLOSED",
  description: "",
  openTime: "",
  closeTime: "",
};

export default function RestaurantList() {
  const [restaurants, setRestaurants] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(emptyForm);

  useEffect(() => {
    let active = true;

    adminRestaurantService
      .getAllRestaurants()
      .then((response) => {
        if (active) setRestaurants(getRestaurants(response));
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load restaurants.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredRestaurants = useMemo(() => {
    const query = search.trim().toLowerCase();
    return restaurants.filter((restaurant) => {
      return (
        String(restaurant.name || "").toLowerCase().includes(query) ||
        String(restaurant.address || "").toLowerCase().includes(query) ||
        String(restaurant.email || "").toLowerCase().includes(query)
      );
    });
  }, [restaurants, search]);

  const handleChange = (event) => {
    setFormData((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    setError("");
    setSaving(true);

    try {
      const contact = Number(formData.contact);
      if (!Number.isSafeInteger(contact) || contact <= 0) {
        throw new Error("Enter a valid contact number.");
      }

      const payload = {
        ...formData,
        contact,
      };
      const created = await adminRestaurantService.addRestaurant(payload);

      if (created) {
        setRestaurants((current) => [created, ...current]);
      } else {
        const response = await adminRestaurantService.getAllRestaurants();
        setRestaurants(getRestaurants(response));
      }

      setShowForm(false);
      setFormData(emptyForm);
    } catch (requestError) {
      setError(requestError.message || "Unable to create restaurant.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (restaurant) => {
    const restaurantId = restaurant.id || restaurant.restaurantId;
    if (!restaurantId) {
      setError("This restaurant does not have an ID and cannot be deleted.");
      return;
    }

    setError("");
    setDeletingId(restaurantId);
    try {
      await adminRestaurantService.deleteRestaurant(restaurantId);
      setRestaurants((current) =>
        current.filter((item) => (item.id || item.restaurantId) !== restaurantId),
      );
    } catch (requestError) {
      setError(requestError.message || "Unable to delete restaurant.");
    } finally {
      setDeletingId(null);
    }
  };

  const closeForm = () => {
    if (saving) return;
    setShowForm(false);
    setFormData(emptyForm);
  };

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-gold">Administration</p>
          <h1 className="mt-1 font-display text-4xl font-semibold text-white">Restaurants</h1>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative block w-full sm:w-72">
            <Search
              size={18}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/55"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search restaurants"
              aria-label="Search restaurants"
              className="h-11 w-full rounded-lg border border-white/15 bg-obsidian pl-10 pr-4 text-sm text-white outline-none focus:border-gold focus:ring-2 focus:ring-gold/20"
            />
          </label>
          <button
            type="button"
            onClick={() => {
              setError("");
              setShowForm(true);
            }}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-gold px-4 text-sm font-semibold text-obsidian transition hover:bg-amber"
          >
            <Plus size={18} />
            Add Restaurant
          </button>
        </div>
      </header>

      {error && (
        <div role="alert" className="rounded-lg border border-red-300/25 bg-red-950/40 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-wine-500/35 bg-wine-700">
        <div className="hidden md:block">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-wine-500/25 bg-obsidian text-xs uppercase tracking-wide text-white/60">
                <tr>
                  <th scope="col" className="px-5 py-4 font-semibold">Restaurant</th>
                  <th scope="col" className="px-5 py-4 font-semibold">Contact</th>
                  <th scope="col" className="px-5 py-4 font-semibold">Address</th>
                  <th scope="col" className="px-5 py-4 font-semibold">Hours</th>
                  <th scope="col" className="px-5 py-4 font-semibold">Status</th>
                  <th scope="col" className="px-5 py-4 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-wine-500/25">
                {loading ? (
                  <tr>
                    <td colSpan="6" className="px-5 py-12 text-center text-white/65">
                      <span className="inline-flex items-center gap-2">
                        <LoaderCircle size={18} className="animate-spin" />
                        Loading restaurants...
                      </span>
                    </td>
                  </tr>
                ) : filteredRestaurants.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-5 py-12 text-center text-white/65">
                      {error
                        ? "Restaurants could not be loaded."
                        : restaurants.length === 0
                          ? "No restaurants found."
                          : "No restaurants match your search."}
                    </td>
                  </tr>
                ) : (
                  filteredRestaurants.map((restaurant) => {
                    const status = getStatus(restaurant);
                    return (
                      <tr key={restaurant.id || restaurant.restaurantId || restaurant.email}>
                        <td className="px-5 py-4 font-medium text-white">
                          {restaurant.name || "Unnamed restaurant"}
                        </td>
                        <td className="px-5 py-4 text-white/70">{restaurant.contact ?? "—"}</td>
                        <td className="px-5 py-4 text-white/70">{restaurant.address || "—"}</td>
                        <td className="px-5 py-4 text-white/70">
                          {restaurant.openTime || "—"} – {restaurant.closeTime || "—"}
                        </td>
                        <td className="px-5 py-4">
                          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClass(status)}`}>
                            {status}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <button
                            type="button"
                            onClick={() => handleDelete(restaurant)}
                            disabled={deletingId === (restaurant.id || restaurant.restaurantId)}
                            aria-label={`Delete ${restaurant.name || "restaurant"}`}
                            className="inline-flex items-center gap-2 rounded-lg border border-red-300/30 px-3 py-2 text-sm font-medium text-red-200 transition hover:bg-red-950/60 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {deletingId === (restaurant.id || restaurant.restaurantId) ? (
                              <LoaderCircle size={16} className="animate-spin" />
                            ) : (
                              <Trash2 size={16} />
                            )}
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
        <div className="divide-y divide-white/10 md:hidden">
          {loading ? (
            <div className="flex items-center justify-center gap-2 px-5 py-12 text-sm text-white/65">
              <LoaderCircle size={18} className="animate-spin" />
              Loading restaurants...
            </div>
          ) : filteredRestaurants.length === 0 ? (
            <p className="px-5 py-12 text-center text-sm text-white/65">
              {error
                ? "Restaurants could not be loaded."
                : restaurants.length === 0
                  ? "No restaurants found."
                  : "No restaurants match your search."}
            </p>
          ) : (
            filteredRestaurants.map((restaurant) => {
              const status = getStatus(restaurant);
              const restaurantId = restaurant.id || restaurant.restaurantId;
              return (
                <article
                  key={restaurantId || restaurant.email}
                  className="space-y-3 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="min-w-0 break-words font-semibold text-white">
                      {restaurant.name || "Unnamed restaurant"}
                    </h2>
                    <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${statusClass(status)}`}>
                      {status}
                    </span>
                  </div>
                  <dl className="space-y-1 text-sm text-white/70">
                    <div><dt className="inline font-medium text-white">Contact: </dt><dd className="inline">{restaurant.contact ?? "—"}</dd></div>
                    <div><dt className="inline font-medium text-white">Address: </dt><dd className="inline break-words">{restaurant.address || "—"}</dd></div>
                    <div><dt className="inline font-medium text-white">Hours: </dt><dd className="inline">{restaurant.openTime || "—"} – {restaurant.closeTime || "—"}</dd></div>
                  </dl>
                  <button
                    type="button"
                    onClick={() => handleDelete(restaurant)}
                    disabled={deletingId === restaurantId}
                    aria-label={`Delete ${restaurant.name || "restaurant"}`}
                    className="inline-flex items-center gap-2 rounded-lg border border-red-300/30 px-3 py-2 text-sm font-medium text-red-200 transition hover:bg-red-950/60 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {deletingId === restaurantId ? (
                      <LoaderCircle size={16} className="animate-spin" />
                    ) : (
                      <Trash2 size={16} />
                    )}
                    Delete
                  </button>
                </article>
              );
            })
          )}
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/65 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-restaurant-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-wine-500/40 bg-wine-950 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <h2 id="create-restaurant-title" className="font-display text-2xl font-semibold text-white">
                Add restaurant
              </h2>
              <button
                type="button"
                onClick={closeForm}
                aria-label="Close form"
                className="rounded-md p-2 text-white/65 hover:bg-wine-700"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4 p-6">
              {[
                { label: "Name", name: "name", type: "text" },
                { label: "Email", name: "email", type: "email" },
                { label: "Contact", name: "contact", type: "number" },
                { label: "Address", name: "address", type: "text" },
              ].map(({ label, name, type }) => (
                <label key={name} className="block text-sm font-medium text-white/85">
                  {label}
                  <input
                    required
                    type={type}
                    name={name}
                    value={formData[name]}
                    onChange={handleChange}
                    min={name === "contact" ? "1" : undefined}
                    step={name === "contact" ? "1" : undefined}
                    className="mt-1.5 h-10 w-full rounded-lg border border-white/15 bg-obsidian px-3 font-normal text-white outline-none focus:border-gold focus:ring-2 focus:ring-gold/20"
                  />
                </label>
              ))}
              <label className="block text-sm font-medium text-white/85">
                Restaurant status
                <select
                  required
                  name="restaurantStatus"
                  value={formData.restaurantStatus}
                  onChange={handleChange}
                  className="mt-1.5 h-10 w-full rounded-lg border border-white/15 bg-obsidian px-3 font-normal text-white outline-none focus:border-gold focus:ring-2 focus:ring-gold/20"
                >
                  {[
                    "OPEN",
                    "CLOSED",
                    "TEMPORARILY_CLOSED",
                    "PERMANENTLY_CLOSED",
                    "UNDER_MAINTENANCE",
                    "BUSY",
                    "NOT_ACCEPTING_ORDERS",
                  ].map((status) => (
                    <option key={status} value={status}>
                      {status.replaceAll("_", " ")}
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium text-white/85">
                  Open time
                  <input
                    required
                    type="time"
                    name="openTime"
                    value={formData.openTime}
                    onChange={handleChange}
                    className="mt-1.5 h-10 w-full rounded-lg border border-white/15 bg-obsidian px-3 font-normal text-white outline-none focus:border-gold focus:ring-2 focus:ring-gold/20"
                  />
                </label>
                <label className="block text-sm font-medium text-white/85">
                  Close time
                  <input
                    required
                    type="time"
                    name="closeTime"
                    value={formData.closeTime}
                    onChange={handleChange}
                    className="mt-1.5 h-10 w-full rounded-lg border border-white/15 bg-obsidian px-3 font-normal text-white outline-none focus:border-gold focus:ring-2 focus:ring-gold/20"
                  />
                </label>
              </div>
              <label className="block text-sm font-medium text-white/85">
                Description
                <textarea
                  name="description"
                  rows="3"
                  value={formData.description}
                  onChange={handleChange}
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3 py-2 font-normal text-white outline-none focus:border-gold focus:ring-2 focus:ring-gold/20"
                />
              </label>
              <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-lg border border-white/15 px-4 py-2 text-sm font-medium text-white/70 hover:bg-wine-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-obsidian hover:bg-amber disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {saving && <LoaderCircle size={16} className="animate-spin" />}
                  Create restaurant
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}
