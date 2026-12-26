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

const recipeImage = document.getElementById('recipe_img');
const recipeImageSource = document.getElementById('recipe_img_src');
const recipeNameContainer = document.getElementById('recipe_name_container');
const recipeName = document.getElementById('recipe_name');
const ingredientsContainer = document.getElementById('recipe_ingredients_container');
const instructionsContainer = document.getElementById('instruction_container');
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
  modes.forEach((item, index) => item?.classList.toggle('activate', index === mode - 1));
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

function buildSearchUrl(mode, query) {
  const base = 'https://www.themealdb.com/api/json/v1/1/';
  const encoded = encodeURIComponent(query.trim());

  switch (mode) {
    case 1: return `${base}search.php?s=${encoded}`;
    case 2: return `${base}search.php?f=${encoded}`;
    case 3: return `${base}random.php`;
    case 4: return `${base}filter.php?i=${encoded}`;
    case 5: return `${base}filter.php?a=${encoded}`;
    case 6: return `${base}filter.php?c=${encoded}`;
    default: throw new Error('Choose a search mode first.');
  }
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
    image.src = meal.strMealThumb || '';
    image.alt = meal.strMeal ? `${meal.strMeal} recipe` : 'Recipe image';
    image.loading = 'lazy';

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

  recipeImageSource.src = meal.strMealThumb || '';
  recipeImageSource.alt = meal.strMeal || 'Recipe image';
  recipeName.textContent = meal.strMeal || 'Untitled recipe';
  instructions.textContent = meal.strInstructions || 'No instructions are available.';

  ingredientsContainer.replaceChildren();
  for (let index = 1; index <= 20; index += 1) {
    const ingredient = meal[`strIngredient${index}`]?.trim();
    if (!ingredient) continue;

    const measure = meal[`strMeasure${index}`]?.trim();
    const item = document.createElement('div');
    item.className = 'ingred_cont';
    item.textContent = measure ? `${ingredient} - ${measure}` : ingredient;
    ingredientsContainer.appendChild(item);
  }
}

async function loadRandomMeals() {
  for (let index = 0; index < 4; index += 1) {
    try {
      const response = await fetch('https://www.themealdb.com/api/json/v1/1/random.php');
      if (!response.ok) throw new Error(`Request failed: ${response.status}`);
      const data = await response.json();
      const meal = data.meals?.[0];
      if (!meal) continue;

      const { card, title, image } = randomCards[index];
      if (!title || !image || !card) continue;

      title.textContent = meal.strMeal.length > 30
        ? `${meal.strMeal.slice(0, 27)}...`
        : meal.strMeal;
      image.src = meal.strMealThumb;
      image.alt = `${meal.strMeal} recipe`;

      const open = () => openRecipe(meal);
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-label', `Open recipe: ${meal.strMeal}`);
      card.addEventListener('click', open);
      card.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          open();
        }
      });
    } catch (error) {
      console.error('Could not load a random recipe:', error);
    }
  }
}

modes.forEach((item, index) => {
  item?.addEventListener('click', () => selectMode(index + 1));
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
