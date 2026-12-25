# Recipe Finder

A browser-based recipe discovery application that uses TheMealDB API to retrieve meal information and render recipe results.

## Features

- Search meals by name.
- Browse meals by first letter.
- Discover a random meal.
- Explore meals by ingredient, area/cuisine, and category.
- Render recipe information from API responses.

## Built With

- HTML5
- CSS3
- Vanilla JavaScript
- TheMealDB API

## Getting Started

```bash
git clone https://github.com/hsnaregia/recipe-website.git
cd recipe-website
```

Open the main HTML file in a modern browser. An internet connection is required for recipe data.

## Data Source

Recipe information is retrieved from [TheMealDB](https://www.themealdb.com/).

## Project Status

A frontend API-consumption project. Important hardening work includes handling empty API results before iterating, validating response data, encoding search input, cleaning up event listeners, and fixing index handling for dynamically generated result cards.
