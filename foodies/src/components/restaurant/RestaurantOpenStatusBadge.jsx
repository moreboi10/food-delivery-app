import { useEffect, useState } from "react";
import { getRestaurantOpenStatus } from "../../utils/timeUtils.js";
import "./RestaurantOpenStatusBadge.css";

export default function RestaurantOpenStatusBadge({ openTime, closeTime }) {
  const [, setMinute] = useState(0);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setMinute((minute) => minute + 1);
    }, 60_000);
    return () => window.clearInterval(intervalId);
  }, []);

  const status = getRestaurantOpenStatus(openTime, closeTime);

  return (
    <span className={`restaurant-open-status ${status.badgeClass}`} role="status">
      {status.label}
    </span>
  );
}
