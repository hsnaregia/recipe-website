# Foodgardi

Foodgardi is a Persian-language recipe discovery website powered by [TheMealDB](https://www.themealdb.com/). It helps users discover recipes by name, first letter, ingredient, country, or category, as well as browse random suggestions.

## Features

- Search recipes by name or first letter
- Discover a random recipe
- Filter by ingredient, area, or category
- Browse random home-page suggestions
- View recipe images, ingredients, measurements, and instructions
- Keyboard-accessible search categories and random recipe cards
- Parallel loading of home-page suggestions
- Loading/error handling for failed API requests

## Tech Stack

- HTML
- CSS
- Tailwind CSS 3
- Vanilla JavaScript (ES modules)
- Node.js built-in test runner
- TheMealDB API

## Getting Started

Requirements: Node.js and npm.

Install dependencies:

```bash
npm ci
```

Run the unit tests:

```bash
npm test
```

Build the Tailwind stylesheet:

```bash
npm run build
```

During development, rebuild the stylesheet automatically:

```bash
npm run watch:css
```

Serve the repository root with a local static server and open `/src/index.html`:

```bash
python -m http.server 8000
```

The project uses root-relative paths for its stylesheet and image assets, so serve it from the repository root rather than opening the HTML file directly.

## Project Structure

```text
recipe-website/
├── assets/
├── dist/
├── src/
│   ├── animations.css
│   ├── index.html
│   ├── input.css
│   ├── recipe-utils.mjs
│   └── script.js
├── tests/
│   └── recipe-utils.test.mjs
├── tailwind.config.js
├── package.json
└── package-lock.json
```

## API Usage

The application uses TheMealDB's public API endpoints:

- `search.php?s=` for recipe-name search
- `search.php?f=` for first-letter search
- `random.php` for a random recipe
- `filter.php?i=` for ingredient filtering
- `filter.php?a=` for area filtering
- `filter.php?c=` for category filtering
- `lookup.php?i=` to retrieve full recipe details

An internet connection is required. API availability and rate limits are controlled by TheMealDB.

## Tests and Continuous Integration

GitHub Actions runs `npm ci`, `npm test`, and `npm run build` on pull requests and pushes to `main`.

The unit tests cover search URL construction, letter-search validation, ingredient extraction, and recipe-title formatting. They do not call the live TheMealDB service. Browser testing with network access is still required to validate the complete search and recipe-detail experience.

## Notes

The interface text is primarily Persian, while recipe, ingredient, area, and category search terms should be entered in English to match TheMealDB's catalogue.
