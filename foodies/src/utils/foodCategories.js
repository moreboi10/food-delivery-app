export function getUniqueFoodCategories(foods = [], initialCategories = []) {
  const categories = [];
  const seen = new Set();

  for (const value of [
    ...initialCategories,
    ...foods.map((food) => food?.category),
  ]) {
    if (typeof value !== "string") continue;

    const category = value.trim();
    const key = category.toLowerCase();
    if (!category || seen.has(key)) continue;

    seen.add(key);
    categories.push(category);
  }

  return categories;
}
