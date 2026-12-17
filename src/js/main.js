// ==========================================
// 1. API FETCH FUNCTION
// ==========================================
async function getMealsRecipes(query = 'chicken', page = 1, limit = 25) {
    try {
        let res = await fetch(`https://nutriplan-api.vercel.app/api/meals/search?q=${query}&page=${page}&limit=${limit}`);
        if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
        }
        let data = await res.json();
        return data;
    } catch (error) {
        console.error("Failed to fetch meal recipes:", error);
        return null;
    }
}

// ==========================================
// 2. DOM CONTENT LOADED (MAIN APPLICATION ENTRY)
// ==========================================
document.addEventListener("DOMContentLoaded", async () => {
    // Highlight the correct sidebar link based on the current page
    updateActiveNavLink();

    // Setup navigation click handlers
    setupNavigation();

    // Fetch and display recipes
    const mealsData = await getMealsRecipes('chicken', 1, 25);
    
    if (mealsData && mealsData.results && mealsData.results.length > 0) {
        console.log("Data loaded successfully:", mealsData);
        renderMealsGrid(mealsData.results);
    } else {
        console.warn("No meals found or API request failed.");
        const noRecipesMessage = document.getElementById("no-recipes-message");
        if (noRecipesMessage) {
            noRecipesMessage.classList.remove("hidden");
        }
    }
});

// ==========================================
// 3. UI RENDER FUNCTIONS
// ==========================================
function renderMealsGrid(recipes) {
    const recipesGrid = document.getElementById("recipes-grid");
    if (!recipesGrid) return;

    // Clear existing content inside the grid
    recipesGrid.innerHTML = "";

    // Loop through the recipes array and append HTML cards
    recipes.forEach((meal) => {
        const cardHTML = `
          <div class="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all overflow-hidden group">
            <div class="relative h-48 overflow-hidden bg-gray-100">
              <img 
                src="${meal.image || 'https://images.unsplash.com/photo-1604908177520-1f3c8e4b5f6e'}" 
                alt="${meal.title || 'Recipe Image'}" 
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <span class="absolute top-3 right-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full text-xs font-semibold text-emerald-700 shadow-sm">
                ${meal.category || 'Meal'}
              </span>
            </div>
            <div class="p-4">
              <h3 class="font-bold text-gray-900 group-hover:text-emerald-600 transition-colors line-clamp-1">
                ${meal.title || 'Untitled Recipe'}
              </h3>
              <p class="text-xs text-gray-500 mt-1 line-clamp-2">
                ${meal.description || 'No description available for this recipe.'}
              </p>
              <div class="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500 font-medium">
                <div class="flex items-center gap-2">
                  <i class="fa-solid fa-utensils text-emerald-600"></i>
                  <span class="font-bold text-gray-900">${meal.type || 'Main'}</span>
                </div>
                <div class="flex items-center gap-2">
                  <i class="fa-solid fa-globe text-blue-600"></i>
                  <span class="font-bold text-gray-900">${meal.area || 'Global'}</span>
                </div>
              </div>
            </div>
          </div>
        `;
        recipesGrid.innerHTML += cardHTML;
    });
}

// ==========================================
// 4. NAVIGATION & ACTIVE STATE LOGIC
// ==========================================
function setupNavigation() {
    const mealsRecipesLink = document.getElementById("meals-recipes-link");
    const productScannerLink = document.getElementById("product-scanner-link");
    const foodLogLink = document.getElementById("food-log-link");

    if (mealsRecipesLink) {
        mealsRecipesLink.addEventListener("click", () => {
            window.location.href = "Recipes.html";
        });
    }

    if (productScannerLink) {
        productScannerLink.addEventListener("click", () => {
            window.location.href = "Products_scanner.html";
        });
    }

    if (foodLogLink) {
        foodLogLink.addEventListener("click", () => {
            window.location.href = "Food_log.html";
        });
    }
}

function updateActiveNavLink() {
    const currentPath = window.location.pathname;

    // Clear existing active styles
    document.querySelectorAll(".nav-link").forEach((link) => {
        link.classList.remove("bg-emerald-50", "text-emerald-700", "shadow-sm");
        link.classList.add("text-gray-600");
    });

    const setActive = (id) => {
        const el = document.getElementById(id);
        if (el) {
            el.classList.add("bg-emerald-50", "text-emerald-700", "shadow-sm");
            el.classList.remove("text-gray-600");
        }
    };

    if (currentPath.includes("Products_scanner.html")) {
        setActive("product-scanner-link");
    } else if (currentPath.includes("Food_log.html")) {
        setActive("food-log-link");
    } else {
        setActive("meals-recipes-link");
    }
}