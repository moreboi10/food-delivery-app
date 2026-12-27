import { m } from "framer-motion";
import "./SpotlightCard.css";

export default function SpotlightCard({
  children,
  className = "",
  ...props
}) {
  const trackPointer = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty(
      "--spotlight-x",
      `${event.clientX - bounds.left}px`,
    );
    event.currentTarget.style.setProperty(
      "--spotlight-y",
      `${event.clientY - bounds.top}px`,
    );
  };

  return (
    <m.article
      className={`spotlight-card card-glass-maroon ${className}`.trim()}
      onPointerMove={trackPointer}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      {...props}
    >
      {children}
    </m.article>
  );
}
