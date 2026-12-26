const API_BASE = "https://www.themealdb.com/api/json/v1/1/";

export function buildSearchUrl(mode, query = "") {
  const url = new URL(API_BASE);
  const normalizedQuery = String(query).trim();

  switch (mode) {
    case 1:
      url.pathname += "search.php";
      url.searchParams.set("s", normalizedQuery);
      break;
    case 2:
      if (!/^[a-z]$/i.test(normalizedQuery)) {
        throw new Error("Letter search requires one English letter.");
      }
      url.pathname += "search.php";
      url.searchParams.set("f", normalizedQuery.toLowerCase());
      break;
    case 3:
      url.pathname += "random.php";
      break;
    case 4:
      url.pathname += "filter.php";
      url.searchParams.set("i", normalizedQuery);
      break;
    case 5:
      url.pathname += "filter.php";
      url.searchParams.set("a", normalizedQuery);
      break;
    case 6:
      url.pathname += "filter.php";
      url.searchParams.set("c", normalizedQuery);
      break;
    default:
      throw new Error("Choose a search mode first.");
  }

  return url.toString();
}

export function extractIngredients(meal) {
  if (!meal || typeof meal !== "object") return [];

  const ingredients = [];
  for (let index = 1; index <= 20; index += 1) {
    const ingredient = String(meal[`strIngredient${index}`] || "").trim();
    if (!ingredient) continue;

    const measure = String(meal[`strMeasure${index}`] || "").trim();
    ingredients.push({
      ingredient,
      measure,
      label: measure ? `${ingredient} - ${measure}` : ingredient,
    });
  }

  return ingredients;
}

export function formatMealTitle(name, maxLength = 30) {
  const title = String(name || "Untitled recipe").trim();
  if (maxLength < 4) throw new RangeError("maxLength must be at least 4.");
  return title.length > maxLength
    ? `${title.slice(0, maxLength - 3)}...`
    : title;
}
