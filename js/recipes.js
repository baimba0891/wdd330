// Recipes page - uses TheMealDB API
// Features: category filter, search, recipe cards, detail modal
import { RecipeService } from "./api.js";

const service = new RecipeService();
const grid = document.getElementById("recipeGrid");
const statusEl = document.getElementById("recipeStatus");
const categorySelect = document.getElementById("category");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const modal = document.getElementById("recipeModal");
const modalContent = document.getElementById("modalContent");
const closeModalBtn = document.getElementById("closeModal");

// Fallback Sierra Leone dishes, used only if the API is down
// This keeps the page working even without internet.
const fallbackRecipes = [
  { idMeal: "salone1", strMeal: "Groundnut Stew", strMealThumb: "https://travelingwiz.com/wp-content/uploads/2025/08/Groundnut-Stew.webp", strCategory: "Beef", strArea: "Sierra Leone", strInstructions: "Groundnut stew is a rich peanut stew with chicken or beef, onions, peppers, and groundnut paste. Serve with rice." },
  { idMeal: "salone2", strMeal: "Jollof Rice", strMealThumb: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800&q=80", strCategory: "Chicken", strArea: "Sierra Leone", strInstructions: "Jollof rice is cooked in a tomato and pepper base with onions and spices. Add chicken and vegetables and cook until the rice is soft." },
  { idMeal: "salone3", strMeal: "Cassava Leaf (Sakasaka)", strMealThumb: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80", strCategory: "Vegetarian", strArea: "Sierra Leone", strInstructions: "Cassava leaf is pounded and cooked with palm oil, onions, peppers, and groundnut. It is a favourite Sunday dish, served with rice." },
  { idMeal: "salone4", strMeal: "Grilled Tilapia and Plantain", strMealThumb: "https://images.unsplash.com/photo-1533777857889-4be7c70b33f7?w=800&q=80", strCategory: "Seafood", strArea: "Sierra Leone", strInstructions: "Grill fresh tilapia with pepper sauce. Serve with fried plantain and salad. A popular beach food in Freetown." }
];

function showStatus(message) {
  if (statusEl) statusEl.textContent = message;
}

function renderRecipes(recipes) {
  if (!grid) return;
  if (!recipes || recipes.length === 0) {
    grid.innerHTML = "<p>No recipes found. Try another category.</p>";
    return;
  }
  grid.innerHTML = recipes.map((meal) => `
    <article class="card">
      <img src="${meal.strMealThumb}" alt="${meal.strMeal}" loading="lazy">
      <div class="card-body">
        <span class="badge">${meal.strCategory || "Recipe"} • ${meal.strArea || "World"}</span>
        <h3>${meal.strMeal}</h3>
        <button class="btn btn-small view-btn" data-id="${meal.idMeal}">View Recipe</button>
      </div>
    </article>
  `).join("");

  // Add click for every View button
  grid.querySelectorAll(".view-btn").forEach((btn) => {
    btn.addEventListener("click", () => openRecipe(btn.dataset.id));
  });
}

async function openRecipe(id) {
  // If it is a fallback recipe, show it directly
  const fallback = fallbackRecipes.find((r) => r.idMeal === id);
  if (fallback) {
    showModal(fallback);
    return;
  }
  try {
    showStatus("Loading recipe...");
    const meal = await service.getDetails(id);
    if (meal) {
      showModal(meal);
      showStatus("");
    }
  } catch (error) {
    showStatus("Could not load that recipe. Please try again.");
  }
}

function showModal(meal) {
  modalContent.innerHTML = `
    <h2>${meal.strMeal}</h2>
    <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
    <p><strong>Category:</strong> ${meal.strCategory || ""} | <strong>Area:</strong> ${meal.strArea || ""}</p>
    <p>${meal.strInstructions ? meal.strInstructions.slice(0, 900) : "No instructions available."}</p>
    <button class="btn" id="addToPlannerBtn">Add to Planner</button>
  `;
  modal.classList.add("open");
  // Save to planner in localStorage
  const addBtn = document.getElementById("addToPlannerBtn");
  if (addBtn) {
    addBtn.addEventListener("click", () => {
      const saved = JSON.parse(localStorage.getItem("salonePlanner") || "[]");
      saved.push({ type: "Recipe", name: meal.strMeal, detail: meal.strCategory || "" });
      localStorage.setItem("salonePlanner", JSON.stringify(saved));
      addBtn.textContent = "Added to Planner ✓";
    });
  }
}

function closeModal() {
  modal.classList.remove("open");
}

async function loadByCategory() {
  const category = categorySelect.value;
  // Sierra Leone dishes are local, not in TheMealDB, so show them directly
  if (category === "Sierra Leone") {
    renderRecipes(saloneRecipes);
    showStatus(`Showing ${saloneRecipes.length} Sierra Leone dishes: Groundnut Stew, Jollof, Cassava Leaf, Boiled Cassava with Palm Oil, Sliced Cassava with Groundnut Soup, Yam, Beans Sauce, Pemahun, Stew Potato Leaves, and more.`);
    return;
  }
  try {
    showStatus(`Loading ${category} recipes from TheMealDB...`);
    const meals = await service.getByCategory(category);
    renderRecipes(meals);
    showStatus(`Showing ${meals.length} ${category} recipes from TheMealDB.`);
  } catch (error) {
    showStatus("API is slow. Showing Sierra Leone favourites instead.");
    renderRecipes(fallbackRecipes);
  }
}

async function searchRecipes() {
  const query = searchInput.value.trim();
  if (!query) {
    loadByCategory();
    return;
  }
  try {
    showStatus(`Searching for "${query}"...`);
    const meals = await service.search(query);
    renderRecipes(meals);
    showStatus(meals.length ? `Found ${meals.length} recipes.` : "No recipes found for that search.");
  } catch (error) {
    showStatus("Search failed. Showing favourites instead.");
    renderRecipes(fallbackRecipes);
  }
}

if (categorySelect) categorySelect.addEventListener("change", loadByCategory);
if (searchBtn) searchBtn.addEventListener("click", searchRecipes);
if (searchInput) searchInput.addEventListener("keydown", (e) => { if (e.key === "Enter") searchRecipes(); });
if (closeModalBtn) closeModalBtn.addEventListener("click", closeModal);
if (modal) modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });

// Load Sierra Leone first, so Salone food shows in main Recipes, not just Home
if (categorySelect) categorySelect.value = "Sierra Leone";
loadByCategory();
