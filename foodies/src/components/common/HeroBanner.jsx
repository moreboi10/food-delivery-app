import { m } from "framer-motion";
import { ArrowRight, Clock3, Leaf, MapPin, UtensilsCrossed } from "lucide-react";
import { Link } from "react-router-dom";
import BrandBadge from "../ui/BrandBadge.jsx";
import GoldButton from "../ui/GoldButton.jsx";
import GhostButton from "../ui/GhostButton.jsx";
import SpotlightCard from "../ui/SpotlightCard.jsx";
import "./HeroBanner.css";

const highlights = [
  { title: "Farm to table fresh", Icon: Leaf },
  { title: "Top local kitchens", Icon: MapPin },
  { title: "Always hot & fresh", Icon: Clock3 },
];

export default function HeroBanner({ featuredFood }) {
  return (
    <section className="hero-banner bg-radial-glow">
      <m.div
        className="hero-banner-content"
        initial={{ opacity: 0, y: 18, filter: "blur(10px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.7, ease: "easeOut" }}
      >
        <BrandBadge>
          <span className="hero-badge-dot" aria-hidden="true" />
          Bold flavors. Delivered fresh.
        </BrandBadge>
        <h1>
          Simply <em>delicious</em>,
          <br />
          always <em>exceptional.</em>
        </h1>
        <p>
          Find the dishes you love, made by local kitchens and brought straight
          to your door.
        </p>
        <div className="hero-banner-actions">
          <GoldButton as={Link} to="/menu">
            Explore Menu <ArrowRight size={17} aria-hidden="true" />
          </GoldButton>
          <GhostButton as={Link} to="/menu#featured-food-title">
            Discover the menu
          </GhostButton>
        </div>
      </m.div>

      <m.div
        className="hero-showcase"
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.12, ease: "easeOut" }}
      >
        <div className="hero-showcase-glow" aria-hidden="true" />
        {featuredFood ? (
          <div className="hero-dish">
            <img
              src={featuredFood.imageUrl || featuredFood.image}
              alt={featuredFood.name}
            />
            <div className="hero-dish-caption">
              <span>From our menu</span>
              <strong>{featuredFood.name}</strong>
            </div>
          </div>
        ) : (
          <div className="hero-dish-placeholder" aria-hidden="true">
            <UtensilsCrossed size={52} strokeWidth={1.2} />
            <span>Freshly made, just for you</span>
          </div>
        )}
      </m.div>

      <div className="hero-highlights bg-hatch-maroon" aria-label="Why Foodies">
        {highlights.map(({ title, Icon }, index) => (
          <SpotlightCard
            key={title}
            className="hero-highlight"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.2 + index * 0.1 }}
          >
            <span className="hero-highlight-icon">
              <Icon size={20} aria-hidden="true" />
            </span>
            <span>{title}</span>
          </SpotlightCard>
        ))}
      </div>
    </section>
  );
}
