function parseTime(time) {
  if (typeof time !== "string") return null;

  const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(time);
  if (!match) return null;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  const seconds = Number(match[3] || 0);
  if (hours > 23 || minutes > 59 || seconds > 59) return null;

  return { hours, minutes, totalMinutes: hours * 60 + minutes };
}

export function formatTime12h(time) {
  const parsed = parseTime(time);
  if (!parsed) return "";

  const displayHour = parsed.hours % 12 || 12;
  const period = parsed.hours >= 12 ? "PM" : "AM";
  return `${displayHour}:${String(parsed.minutes).padStart(2, "0")} ${period}`;
}

export function generateTimeSlots(stepMinutes = 30) {
  if (!Number.isInteger(stepMinutes) || stepMinutes <= 0) {
    throw new RangeError("stepMinutes must be a positive integer.");
  }

  const slots = [];
  for (let totalMinutes = 0; totalMinutes < 24 * 60; totalMinutes += stepMinutes) {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const value = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
    slots.push({ label: formatTime12h(value), value });
  }
  return slots;
}

export function getRestaurantOpenStatus(openTime, closeTime) {
  const open = parseTime(openTime);
  const close = parseTime(closeTime);
  if (!open || !close) {
    return {
      isOpen: false,
      label: "Hours unavailable",
      badgeClass: "restaurant-hours-closed",
    };
  }

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  let isOpen;

  if (open.totalMinutes === close.totalMinutes) {
    isOpen = true;
  } else if (open.totalMinutes < close.totalMinutes) {
    isOpen = currentMinutes >= open.totalMinutes && currentMinutes < close.totalMinutes;
  } else {
    isOpen = currentMinutes >= open.totalMinutes || currentMinutes < close.totalMinutes;
  }

  return {
    isOpen,
    label: isOpen
      ? `Open now · Closes ${formatTime12h(closeTime)}`
      : `Closed · Opens ${formatTime12h(openTime)}`,
    badgeClass: isOpen ? "restaurant-hours-open" : "restaurant-hours-closed",
  };
}
