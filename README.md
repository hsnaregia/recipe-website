# Foodgardi

Foodgardi is a Persian-language recipe discovery website powered by [TheMealDB](https://www.themealdb.com/). It helps users discover recipes by name, first letter, ingredient, country, or category, as well as browse random suggestions.

## Features

- Search recipes by name
- Search by the first letter of a recipe
- Discover a random recipe
- Filter recipes by main ingredient, area, or category
- Browse random recipe suggestions on the home page
- View recipe images, ingredients, measurements, and cooking instructions
- Responsive recipe cards and a dedicated recipe details view

## Tech Stack

- HTML
- CSS
- Tailwind CSS 3
- Vanilla JavaScript
- TheMealDB API

## Getting Started

Requirements: Node.js and npm.

Install the development dependency:

```bash
npm install
```

Run the utility tests and build the Tailwind stylesheet from the repository root:

```bash
npm test
```

```bash

```bash
npm run build
```

To rebuild the stylesheet automatically while editing:

```bash
npm run watch:css
```

Serve the repository root with a local static server and open `/src/index.html`. The project uses root-relative paths for its generated stylesheet and image assets, so it should be served from the repository root rather than opened directly as a file.

## Project Structure

```text
recipe-website/
├── assets/
│   ├── back.png
│   ├── chef.png
│   └── search.png
├── dist/
│   └── output.css
├── src/
│   ├── animations.css
│   ├── index.html
│   ├── input.css
│   └── script.js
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

## Notes

The interface text is primarily Persian, while search terms for recipes, ingredients, areas, and categories should be entered in English to match TheMealDB's catalogue.

## Continuous Integration

GitHub Actions installs the locked dependencies with `npm ci` and runs `npm run build` on pull requests and pushes to `main`. This checks stylesheet generation; it does not replace browser testing against TheMealDB.

## Continuous Integration

GitHub Actions installs the locked dependencies, runs the Node.js unit tests, and builds the Tailwind stylesheet on pull requests and pushes to `main`. Live recipe data still depends on TheMealDB and should be checked in a browser with network access.
