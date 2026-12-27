import { Store, UtensilsCrossed } from "lucide-react";
import "./RoleToggle.css";

const roles = [
  {
    value: "USER",
    label: "Customer",
    Icon: UtensilsCrossed,
    activeClass: "active-user",
  },
  {
    value: "RESTAURANT",
    label: "Restaurant",
    Icon: Store,
    activeClass: "active-restaurant",
  },
];

export default function RoleToggle({ role, onChange }) {
  return (
    <div className="auth-role-toggle" role="group" aria-label="Account type">
      {roles.map(({ value, label, Icon, activeClass }) => {
        const active = role === value;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(value)}
            className={`auth-role-option${active ? ` ${activeClass}` : ""}`}
          >
            <Icon size={16} aria-hidden="true" />
            {label}
          </button>
        );
      })}
    </div>
  );
}
