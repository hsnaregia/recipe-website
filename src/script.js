import { buildSearchUrl, extractIngredients, formatMealTitle } from "./recipe-utils.mjs";

const modes = Array.from({ length: 6 }, (_, index) =>
  document.getElementById(`li${index + 1}`)
);

const main = document.getElementById('bot_main_menu');
const nav = document.getElementById('nav');
const searchResults = document.getElementById('search_item');
const recipeContainer = document.getElementById('recipe_container');
const searchForm = document.getElementById('form');
const searchInput = document.getElementById('search_input');
const searchImage = document.getElementById('search_img');
const searchButton = document.getElementById('search_btn');
const instructionText = document.getElementById('change_txt');
const searchLock = document.getElementById('lock_txt');
const returnButton = document.getElementById('return');

const recipeImageSource = document.getElementById('recipe_img_src');
const recipeName = document.getElementById('recipe_name');
const ingredientsContainer = document.getElementById('recipe_ingredients_container');
const instructions = document.getElementById('instruction');

const randomCards = Array.from({ length: 4 }, (_, index) => {
  const number = index + 1;
  const title = document.getElementById(`random_itm_txt_${number}`);
  const image = document.getElementById(`random_itm_img_${number}`);
  return { card: title?.closest('.card'), title, image };
});

let activeMode = 0;
let rowCount = 0;

const modeLabels = [
  'اسم غذای مورد نظر را وارد کن!',
  'حرف اول انگلیسی دستور پخت را وارد کن!',
  'یک غذای تصادفی دریافت کن!',
  'یک ماده اصلی را به انگلیسی وارد کن!',
  'کشور مورد علاقه‌ات را وارد کن!',
  'دسته‌بندی غذایی را وارد کن!',
];

function toggle(element, visible) {
  element?.classList.toggle('show', visible);
  element?.classList.toggle('hide', !visible);
}

function selectMode(mode) {
  activeMode = mode;
  modes.forEach((item, index) => {
    item?.classList.toggle('activate', index === mode - 1);
    item?.setAttribute('aria-pressed', String(index === mode - 1));
  });
  const needsInput = mode !== 3;
  toggle(searchImage, needsInput);
  toggle(searchInput, needsInput);
  toggle(searchButton, true);
  toggle(searchLock, false);
  instructionText.textContent = modeLabels[mode - 1];
  searchInput.value = '';
  searchInput.placeholder = mode === 2 ? 'یک حرف انگلیسی...' : 'جستجو به انگلیسی...';
  searchInput.maxLength = mode === 2 ? 1 : 100;
}

function clearResults() {
  for (let index = 0; index < rowCount; index += 1) {
    document.getElementById(`row${index}`)?.remove();
  }
  rowCount = 0;

}

function showHome() {
  toggle(recipeContainer, false);
  toggle(searchResults, false);
  toggle(main, true);
  toggle(nav, true);
  clearResults();
  ingredientsContainer.replaceChildren();
}

async function searchRecipes() {
  if (!activeMode) {
    alert('ابتدا یکی از روش‌های جستجو را انتخاب کن.');
    return;
  }

  const query = searchInput.value.trim();
  if (activeMode !== 3 && !query) {
    searchInput.focus();
    return;
  }

  if (activeMode === 2 && !/^[a-z]$/i.test(query)) {
    alert('برای جستجوی حرفی فقط یک حرف انگلیسی وارد کن.');
    return;
  }

  searchButton.disabled = true;
  try {
    const response = await fetch(buildSearchUrl(activeMode, query));
    if (!response.ok) throw new Error(`Request failed: ${response.status}`);
    const data = await response.json();
    const meals = data.meals || [];

    if (!meals.length) {
      alert('غذای مورد نظر پیدا نشد!');
      return;
    }

    renderResults(meals);
    toggle(main, false);
    toggle(nav, false);
    toggle(searchResults, true);
  } catch (error) {
    console.error('Recipe search failed:', error);
    alert('دریافت دستور غذا با مشکل مواجه شد. دوباره تلاش کن.');
  } finally {
    searchButton.disabled = false;
  }
}

function renderResults(meals) {
  clearResults();
  const mealsPerRow = 5;

  meals.forEach((meal, index) => {
    const rowIndex = Math.floor(index / mealsPerRow);
    let row = document.getElementById(`row${rowIndex}`);

    if (!row) {
      row = document.createElement('div');
      row.className = 'creative_row_1';
      row.id = `row${rowIndex}`;
      searchResults.appendChild(row);
      rowCount += 1;
    }

    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'card';
    card.dataset.mealIndex = String(index);

    const title = document.createElement('h2');
    title.className = 'card_txt';
    title.textContent = meal.strMeal || 'Untitled recipe';

    const image = document.createElement('img');
    image.className = 'card_img';
    image.alt = meal.strMeal ? `${meal.strMeal} recipe` : 'Recipe image';
    image.loading = 'lazy';
    if (meal.strMealThumb) {
      image.src = meal.strMealThumb;
      image.addEventListener('error', () => {
        image.hidden = true;
      }, { once: true });
    } else {
      image.hidden = true;
    }

    card.append(title, image);
    card.addEventListener('click', () => openRecipe(meals[index]));
    row.appendChild(card);
  });
}

async function openRecipe(meal) {
  if (!meal) return;

  if (!meal.strInstructions && meal.idMeal) {
    try {
      const response = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${encodeURIComponent(meal.idMeal)}`);
      if (!response.ok) throw new Error(`Request failed: ${response.status}`);
      const data = await response.json();
      meal = data.meals?.[0];
      if (!meal) throw new Error('Recipe details were not found.');
    } catch (error) {
      console.error('Could not load recipe details:', error);
      alert('جزئیات دستور غذا دریافت نشد. دوباره تلاش کن.');
      return;
    }
  }

  toggle(main, false);
  toggle(searchResults, false);
  toggle(nav, false);
  toggle(recipeContainer, true);

  if (meal.strMealThumb) {
    recipeImageSource.src = meal.strMealThumb;
    recipeImageSource.hidden = false;
  } else {
    recipeImageSource.removeAttribute("src");
    recipeImageSource.hidden = true;
  }
  recipeImageSource.alt = meal.strMeal || "Recipe image";
  recipeName.textContent = meal.strMeal || 'Untitled recipe';
  instructions.textContent = meal.strInstructions || 'No instructions are available.';

  ingredientsContainer.replaceChildren();
  extractIngredients(meal).forEach(({ label }) => {
    const item = document.createElement('div');
    item.className = 'ingred_cont';
    item.textContent = label;
    ingredientsContainer.appendChild(item);
  });
}

async function loadRandomMeals() {
  const results = await Promise.allSettled(
    randomCards.map(async () => {
      const response = await fetch(buildSearchUrl(3));
      if (!response.ok) throw new Error(`Request failed: ${response.status}`);
      const data = await response.json();
      const meal = data.meals?.[0];
      if (!meal) throw new Error("The API returned no random recipe.");
      return meal;
    })
  );

  results.forEach((result, index) => {
    const { card, title, image } = randomCards[index];
    if (!card || !title || !image) return;

    if (result.status === "rejected") {
      title.textContent = "Unavailable";
      image.hidden = true;
      console.error("Could not load a random recipe:", result.reason);
      return;
    }

    const meal = result.value;
    title.textContent = formatMealTitle(meal.strMeal);
    if (meal.strMealThumb) {
      image.src = meal.strMealThumb;
      image.hidden = false;
    } else {
      image.removeAttribute("src");
      image.hidden = true;
    }
    image.alt = `${meal.strMeal || "Recipe"} recipe`;

    const open = () => openRecipe(meal);
    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-label", `Open recipe: ${meal.strMeal || "recipe"}`);
    card.addEventListener("click", open);
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        open();
      }
    });
  });
}

modes.forEach((item, index) => {
  if (!item) return;
  const mode = index + 1;
  item.setAttribute("role", "button");
  item.setAttribute("tabindex", "0");
  item.setAttribute("aria-label", `Search recipes by ${["name", "letter", "random", "ingredient", "area", "category"][index]}`);
  item.addEventListener("click", () => selectMode(mode));
  item.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectMode(mode);
    }
  });
});

searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  searchRecipes();
});

returnButton.addEventListener('click', showHome);

toggle(searchImage, false);
toggle(searchInput, false);
toggle(searchButton, false);
toggle(searchLock, true);
loadRandomMeals();
