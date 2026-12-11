const API_URL = "https://www.themealdb.com/api/json/v1/1/search.php?s=";

const form = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const limitInput = document.getElementById("limit-input");
const statusText = document.getElementById("status");
const results = document.getElementById("results");
const showAllButton = document.getElementById("show-all");
const template = document.getElementById("meal-template");

let meals = [];          // every meal found by the latest search
let latestSearch = 0;    // lets us ignore slow, outdated responses

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const query = searchInput.value.trim();
  const limit = Number(limitInput.value);
  const searchNumber = ++latestSearch;

  // Erase the previous results
  meals = [];
  results.replaceChildren();
  showAllButton.classList.add("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });

  if (!query) {
    statusText.textContent = "Enter a meal name.";
    return;
  }
  statusText.textContent = "Searching...";

  try {
    const response = await fetch(API_URL + encodeURIComponent(query));
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (searchNumber !== latestSearch) return;

    meals = data.meals || [];   // the API returns null when nothing matches
    if (meals.length === 0) {
      statusText.textContent = `No meals found for "${query}". Try another word.`;
      return;
    }
    showMeals(limit);
  } catch (error) {
    if (searchNumber !== latestSearch) return;
    statusText.textContent = "Could not load meals. Check your connection and search again.";
    console.error(error);
  }
});

showAllButton.addEventListener("click", () => showMeals(meals.length));

// Adds cards until "count" meals are on the page
function showMeals(count) {
  meals.slice(results.children.length, count).forEach((meal) => {
    results.appendChild(createCard(meal));
  });

  const shown = results.children.length;
  statusText.textContent = `Showing ${shown} of ${meals.length} meals.`;
  showAllButton.classList.toggle("hidden", shown >= meals.length);
}

function createCard(meal) {
  const card = template.content.firstElementChild.cloneNode(true);
  const image = card.querySelector(".meal-image");
  image.src = meal.strMealThumb;
  image.alt = meal.strMeal;
  card.querySelector(".meal-title").textContent = meal.strMeal;
  card.querySelector(".meal-id").textContent = meal.idMeal;
  card.querySelector(".meal-name").textContent = meal.strMeal;
  card.querySelector(".meal-instructions").textContent = meal.strInstructions;
  return card;
}
