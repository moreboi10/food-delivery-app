import "./FoodFilter.css";

export default function FoodFilter({
  category,
  setCategory,
  categories = [],
  searchText,
  onSearchChange,
}) {
  const categoryNames = ["All", ...categories];

  return (
    <section className="food-filter" aria-label="Filter menu">
      <label className="food-filter-search">
        <span>Search food</span>
        <input
          type="search"
          value={searchText}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search dishes..."
        />
      </label>
      <div className="food-category-filters" aria-label="Food categories">
        {categoryNames.map((name) => (
          <button
            key={name}
            className={`food-filter-pill${category === name ? " selected" : ""}`}
            type="button"
            aria-pressed={category === name}
            onClick={() => setCategory(name)}
          >
            {name}
          </button>
        ))}
      </div>
    </section>
  );
}
