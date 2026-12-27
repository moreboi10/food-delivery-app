import { useEffect, useState } from "react";
import { useAuth } from "../../../context/AuthContext.jsx";
import Loader from "../../../components/common/Loader.jsx";
import { getCurrentUser, updateCurrentUser } from "../../../services/userService.js";
import "./Profile.css";

const initialForm = { name: "", email: "", contact: "" };

export default function Profile() {
  const { email: authEmail, updateSession } = useAuth();
  const [formData, setFormData] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((user) => {
        if (active) {
          setFormData({
            name: user.name || "",
            email: user.email || authEmail || "",
            contact: String(user.contact ?? ""),
          });
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || "Unable to load profile.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authEmail]);

  const handleChange = (event) => {
    setFormData((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const contact = Number(formData.contact);
    if (!Number.isSafeInteger(contact) || contact <= 0) {
      setError("Enter a valid contact number.");
      return;
    }

    setSaving(true);
    try {
      const response = await updateCurrentUser({
        name: formData.name,
        email: formData.email,
        contact,
      });
      const updatedUser = response.user || response;
      setFormData({
        name: updatedUser.name || formData.name,
        email: updatedUser.email || formData.email,
        contact: String(updatedUser.contact ?? contact),
      });
      updateSession({
        token: response.token,
        email: updatedUser.email || formData.email,
      });
      setSuccess("Your profile has been updated.");
    } catch (requestError) {
      setError(requestError.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader label="Loading profile..." />;

  return (
    <main className="container profile-page">
      <section className="profile-card">
        <p className="profile-eyebrow">Account</p>
        <h1>My Profile</h1>
        <p className="profile-intro">Keep your contact details up to date.</p>

        {error && <div className="profile-message error" role="alert">{error}</div>}
        {success && <div className="profile-message success" role="status">{success}</div>}

        <form className="profile-form" onSubmit={handleSubmit}>
          <label>
            Name
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              autoComplete="name"
              required
            />
          </label>
          <label>
            Email
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </label>
          <label>
            Contact
            <input
              type="tel"
              name="contact"
              value={formData.contact}
              onChange={handleChange}
              autoComplete="tel"
              required
            />
          </label>
          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save changes"}
          </button>
        </form>
      </section>
    </main>
  );
}
