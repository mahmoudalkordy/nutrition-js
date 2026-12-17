
const CATEGORIES = [
  { name: 'Beef', icon: 'fa-drumstick-bite', bg: 'from-rose-50 to-red-50', border: 'border-rose-200 hover:border-rose-400', iconBg: 'bg-red-500' },
  { name: 'Chicken', icon: 'fa-drumstick-bite', bg: 'from-amber-50 to-orange-50', border: 'border-amber-200 hover:border-amber-400', iconBg: 'bg-orange-500' },
  { name: 'Dessert', icon: 'fa-cake-candles', bg: 'from-pink-50 to-rose-50', border: 'border-pink-200 hover:border-pink-400', iconBg: 'bg-pink-500' },
  { name: 'Lamb', icon: 'fa-drumstick-bite', bg: 'from-orange-50 to-amber-50', border: 'border-orange-200 hover:border-orange-400', iconBg: 'bg-amber-500' },
  { name: 'Miscellaneous', icon: 'fa-bowl-rice', bg: 'from-slate-50 to-gray-50', border: 'border-slate-200 hover:border-slate-400', iconBg: 'bg-slate-500' },
  { name: 'Pasta', icon: 'fa-bowl-food', bg: 'from-yellow-50 to-amber-50', border: 'border-yellow-200 hover:border-yellow-400', iconBg: 'bg-yellow-500' },
  { name: 'Pork', icon: 'fa-bacon', bg: 'from-red-50 to-rose-50', border: 'border-red-200 hover:border-red-400', iconBg: 'bg-rose-500' },
  { name: 'Seafood', icon: 'fa-fish', bg: 'from-sky-50 to-blue-50', border: 'border-sky-200 hover:border-sky-400', iconBg: 'bg-blue-500' },
  { name: 'Side', icon: 'fa-plate-wheat', bg: 'from-emerald-50 to-teal-50', border: 'border-emerald-200 hover:border-emerald-400', iconBg: 'bg-emerald-500' },
  { name: 'Starter', icon: 'fa-utensils', bg: 'from-cyan-50 to-teal-50', border: 'border-cyan-200 hover:border-cyan-400', iconBg: 'bg-cyan-500' },
  { name: 'Vegan', icon: 'fa-leaf', bg: 'from-green-50 to-emerald-50', border: 'border-green-200 hover:border-green-400', iconBg: 'bg-green-500' },
  { name: 'Vegetarian', icon: 'fa-seedling', bg: 'from-lime-50 to-green-50', border: 'border-lime-200 hover:border-lime-400', iconBg: 'bg-lime-500' }
];

const CUISINES = [
  "All Recipes", "Egyptian", "Afghan", "Albanian", "Algerian", "Andorran", 
  "Angolan", "Antiguan, Barbudan", "Argentine", "Armenian", "Aruban", "Australian"
];

let activeQuery = 'chicken';
let activeCuisine = 'All Recipes';


async function getMealsRecipes(query = 'chicken', page = 1, limit = 25) {
    try {
        let res = await fetch(`https://nutriplan-api.vercel.app/api/meals/search?q=${query}&page=${page}&limit=${limit}`);
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        let data = await res.json();
        return data;
    } catch (error) {
        console.error("Failed to fetch meal recipes:", error);
        return null;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const loadingOverlay = document.getElementById("app-loading-overlay");
    if (loadingOverlay) {
        loadingOverlay.classList.add("hidden");
    }

    setupNavigation();
    updateActiveNavLink();
    renderCategories();
    renderCuisines();
    setupSearchInput();
    setupLayoutToggle();

    if (document.getElementById("all-recipies")) {
        fetchAndDisplayMeals(activeQuery);
    }
});

async function fetchAndDisplayMeals(query) {
    const mealsData = await getMealsRecipes(query, 1, 25);
    const noRecipesMessage = document.getElementById("no-recipes-message");
    
    if (mealsData && mealsData.results && mealsData.results.length > 0) {
        if (noRecipesMessage) noRecipesMessage.classList.add("hidden");
        renderMealsGrid(mealsData.results);
    } else {
        const recipesGrid = document.querySelector("#all-recipies .grid-container");
        if (recipesGrid) recipesGrid.innerHTML = "";
        if (noRecipesMessage) noRecipesMessage.classList.remove("hidden");
    }
}


function renderCategories() {
    const categoriesGrid = document.getElementById("categories-grid");
    if (!categoriesGrid) return;

    categoriesGrid.innerHTML = CATEGORIES.map(cat => `
        <div 
          class="category-card bg-gradient-to-br ${cat.bg} rounded-xl p-3 border ${cat.border} hover:shadow-md cursor-pointer transition-all group"
          data-category="${cat.name}"
        >
          <div class="flex items-center gap-2.5">
            <div class="text-white w-9 h-9 ${cat.iconBg} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
              <i class="fa-solid ${cat.icon}"></i>
            </div>
            <div>
              <h3 class="text-sm font-bold text-gray-900">${cat.name}</h3>
            </div>
          </div>
        </div>
    `).join('');

    document.querySelectorAll(".category-card").forEach(card => {
        card.addEventListener("click", () => {
            const selectedCategory = card.dataset.category;
            activeCuisine = "All Recipes";
            renderCuisines();
            activeQuery = selectedCategory;
            fetchAndDisplayMeals(selectedCategory);
        });
    });
}

function renderCuisines() {
    const cuisinesContainer = document.querySelector("#search-filters-section .flex.items-center.gap-3");
    if (!cuisinesContainer) return;

    cuisinesContainer.innerHTML = CUISINES.map(cuisine => {
        const isActive = cuisine === activeCuisine;
        const activeClasses = isActive 
            ? "bg-emerald-600 text-white hover:bg-emerald-700" 
            : "bg-gray-100 text-gray-700 hover:bg-gray-200";

        return `<button class="cuisine-pill px-4 py-2 rounded-full font-medium text-sm whitespace-nowrap transition-all ${activeClasses}" data-cuisine="${cuisine}">${cuisine}</button>`;
    }).join('');

    document.querySelectorAll('.cuisine-pill').forEach(pill => {
        pill.addEventListener('click', () => {
            activeCuisine = pill.dataset.cuisine;
            renderCuisines(); 
            const queryToSearch = activeCuisine === "All Recipes" ? activeQuery : activeCuisine;
            fetchAndDisplayMeals(queryToSearch);
        });
    });
}


function setupSearchInput() {
    const searchInput = document.getElementById("search-input");
    if (!searchInput) return;

    let debounceTimer;

    function executeSearch(value) {
        const query = value.trim();
        activeQuery = query || 'chicken';
        activeCuisine = "All Recipes";
        renderCuisines();
        fetchAndDisplayMeals(activeQuery);
    }

    searchInput.addEventListener("input", (e) => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            executeSearch(e.target.value);
        }, 400); 
    });

    searchInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            e.preventDefault(); 
            clearTimeout(debounceTimer); 
            executeSearch(e.target.value);
        }
    });
}

function renderMealsGrid(recipes) {
    const container = document.getElementById("all-recipies");
    if (!container) return;

    // Update the recipe count dynamically
    const countEl = document.getElementById("recipe-count");
    if (countEl) countEl.textContent = `Showing ${recipes.length} recipes`;

    let grid = container.querySelector(".grid-container");
    if (!grid) {
        grid = document.createElement("div");
        
        // Check if the list view button is currently active to maintain layout across searches
        const isListActive = document.getElementById("list-view-btn")?.classList.contains("bg-white");
        grid.className = isListActive 
            ? "grid-container grid grid-cols-1 md:grid-cols-2 gap-6 mt-4" 
            : "grid-container grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-4";
            
        container.appendChild(grid);
    }

    grid.innerHTML = recipes.map(meal => {
        const image = meal.image || meal.strMealThumb || meal.thumbnail || meal.img || meal.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80';
        const title = meal.title || meal.strMeal || meal.name || 'Untitled Recipe';
        const category = meal.category || meal.strCategory || 'Meal';
        const area = meal.area || meal.strArea || 'Global';
        const description = meal.description || meal.strInstructions || 'No description available for this recipe.';
        const mealId = meal.idMeal || meal._id || meal.id;

        return `
          <div 
            onclick="window.openMealDetails('${mealId}')"
            class="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all overflow-hidden group cursor-pointer"
          >
            <div class="relative h-48 overflow-hidden bg-gray-100">
              <img 
                src="${image}" 
                alt="${title}" 
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80';"
              />
              <span class="absolute top-3 right-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full text-xs font-semibold text-emerald-700 shadow-sm">
                ${category}
              </span>
            </div>
            <div class="p-4">
              <h3 class="font-bold text-gray-900 group-hover:text-emerald-600 transition-colors line-clamp-1">
                ${title}
              </h3>
              <p class="text-xs text-gray-500 mt-1 line-clamp-2">
                ${description}
              </p>
              <div class="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500 font-medium">
                <div class="flex items-center gap-2">
                  <i class="fa-solid fa-utensils text-emerald-600"></i>
                  <span class="font-bold text-gray-900">Main</span>
                </div>
                <div class="flex items-center gap-2">
                  <i class="fa-solid fa-globe text-blue-600"></i>
                  <span class="font-bold text-gray-900">${area}</span>
                </div>
              </div>
            </div>
          </div>
        `;
    }).join('');
}

function setupNavigation() {
    const mealsLink = document.getElementById("meals-recipes-link");
    const scannerLink = document.getElementById("product-scanner-link");

    if (mealsLink && mealsLink.tagName === "BUTTON") {
        mealsLink.addEventListener("click", () => {
            window.location.href = "index.html";
        });
    }

    if (scannerLink && scannerLink.tagName === "BUTTON") {
        scannerLink.addEventListener("click", () => {
            window.location.href = "Products_scanner.html";
        });
    }
}

function updateActiveNavLink() {
    const currentPath = window.location.pathname.toLowerCase();
    const navLinks = document.querySelectorAll(".nav-link");

    navLinks.forEach(link => {
        const href = link.getAttribute("href");
        if (href && currentPath.includes(href.toLowerCase())) {
            link.classList.add("bg-emerald-50", "text-emerald-600");
        }
    });
}


window.openMealDetails = async function(id) {
    if (!id) return;

    try {
        const res = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
        const data = await res.json();
        const meal = data.meals ? data.meals[0] : null;

        if (!meal) throw new Error("Meal details not found");

        const allRecipesSection = document.getElementById('all-recipies');
        const searchFiltersSection = document.getElementById('search-filters-section');
        const categoriesSection = document.getElementById('meal-categories-section'); 
        const detailsSection = document.getElementById('meal-details');

        if (allRecipesSection) allRecipesSection.classList.add('hidden');
        if (searchFiltersSection) searchFiltersSection.classList.add('hidden');
        if (categoriesSection) categoriesSection.classList.add('hidden'); 
        if (detailsSection) detailsSection.classList.remove('hidden');

        const titleEl = detailsSection.querySelector('h1');
        const imgEl = detailsSection.querySelector('img');
        if (titleEl) titleEl.textContent = meal.strMeal;
        if (imgEl) imgEl.src = meal.strMealThumb;

        const tagsContainer = detailsSection.querySelector('.flex.items-center.gap-3.mb-3');
        if (tagsContainer) {
            tagsContainer.innerHTML = `
                <span class="px-3 py-1 bg-emerald-500 text-white text-sm font-semibold rounded-full">${meal.strCategory || 'Meal'}</span>
                <span class="px-3 py-1 bg-blue-500 text-white text-sm font-semibold rounded-full">${meal.strArea || 'Global'}</span>
            `;
        }

        const ingredientsGrid = detailsSection.querySelector('.grid.grid-cols-1.md\\:grid-cols-2');
        if (ingredientsGrid) {
            let ingredientsHTML = '';
            for (let i = 1; i <= 20; i++) {
                const ingredient = meal[`strIngredient${i}`];
                const measure = meal[`strMeasure${i}`];
                
                if (ingredient && ingredient.trim() !== '') {
                    if (ingredient !== 'null' && ingredient !== 'undefined') {
                        ingredientsHTML += `
                            <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-emerald-50 transition-colors">
                                <input type="checkbox" class="ingredient-checkbox w-5 h-5 text-emerald-600 rounded border-gray-300" />
                                <span class="text-gray-700">
                                    <span class="font-medium text-gray-900">${measure && measure !== 'null' ? measure : ''}</span> ${ingredient}
                                </span>
                            </div>
                        `;
                    }
                }
            }
            ingredientsGrid.innerHTML = ingredientsHTML;
        }

        const instructionsContainer = detailsSection.querySelectorAll('.bg-white.rounded-2xl.shadow-lg.p-6')[1]?.querySelector('.space-y-4');
        if (instructionsContainer && meal.strInstructions) {
            const steps = meal.strInstructions.split('.').filter(step => step.trim() !== '');
            instructionsContainer.innerHTML = steps.map((step, index) => `
                <div class="flex gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors">
                    <div class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">${index + 1}</div>
                    <p class="text-gray-700 leading-relaxed pt-2">${step.trim()}.</p>
                </div>
            `).join('');
        }

        const videoIframe = detailsSection.querySelector('iframe');
        const videoSection = videoIframe ? videoIframe.closest('.bg-white.rounded-2xl') : null;
        
        if (videoIframe && videoSection) {
            if (meal.strYoutube) {
                const videoId = meal.strYoutube.split('v=')[1];
                videoIframe.src = `https://www.youtube.com/embed/${videoId}`;
                videoSection.classList.remove('hidden');
            } else {
                videoSection.classList.add('hidden');
            }
        }

        window.scrollTo({ top: 0, behavior: 'smooth' });

    } catch (error) {
        console.error("Failed to load meal details:", error);
    }
};


document.addEventListener("DOMContentLoaded", () => {
    const backBtn = document.getElementById('back-to-meals-btn');
    
    if (backBtn) {
        backBtn.addEventListener('click', () => {
            const allRecipesSection = document.getElementById('all-recipies');
            const searchFiltersSection = document.getElementById('search-filters-section');
            const categoriesSection = document.getElementById('meal-categories-section');
            const detailsSection = document.getElementById('meal-details');

            if (detailsSection) detailsSection.classList.add('hidden');
            if (allRecipesSection) allRecipesSection.classList.remove('hidden');
            if (searchFiltersSection) searchFiltersSection.classList.remove('hidden');
            if (categoriesSection) categoriesSection.classList.remove('hidden');
        });
    }
});


let currentActiveMeal = {
    title: "",
    image: "",
    baseCalories: 275,
    baseProtein: 0,
    baseCarbs: 0,
    baseFat: 0
};

document.addEventListener("DOMContentLoaded", () => {
    const mainLogBtn = document.getElementById('main-log-meal-btn');
    const modal = document.getElementById('log-meal-modal');
    const cancelBtn = document.getElementById('modal-cancel-btn');
    const logBtn = document.getElementById('modal-log-btn');
    
    const servingInput = document.getElementById('serving-input');
    const decreaseBtn = document.getElementById('btn-decrease-serving');
    const increaseBtn = document.getElementById('btn-increase-serving');

    function updateModalNutrition(servings) {
        const calEl = document.getElementById('modal-cal-val');
        const proEl = document.getElementById('modal-pro-val');
        const carEl = document.getElementById('modal-car-val');
        const fatEl = document.getElementById('modal-fat-val');

        if (calEl) calEl.textContent = currentActiveMeal.baseCalories * servings;
        if (proEl) proEl.textContent = (currentActiveMeal.baseProtein * servings) + 'g';
        if (carEl) carEl.textContent = (currentActiveMeal.baseCarbs * servings) + 'g';
        if (fatEl) fatEl.textContent = (currentActiveMeal.baseFat * servings) + 'g';
    }

    function openModal() {
        if (!modal) return;
        const titleEl = document.querySelector('#meal-details h1');
        const imgEl = document.querySelector('#meal-details img');

        currentActiveMeal.title = titleEl ? titleEl.textContent : "Meal";
        currentActiveMeal.image = imgEl ? imgEl.src : "";

        const modalImg = document.getElementById('modal-meal-img');
        const modalTitle = document.getElementById('modal-meal-title');

        if (modalImg) modalImg.src = currentActiveMeal.image;
        if (modalTitle) modalTitle.textContent = currentActiveMeal.title;
        if (servingInput) servingInput.value = 1;
        
        updateModalNutrition(1);

        modal.classList.remove('hidden');
        setTimeout(() => {
            modal.classList.remove('opacity-0');
            modal.querySelector('div')?.classList.remove('scale-95');
        }, 10);
    }

    function closeModal() {
        if (!modal) return;
        modal.classList.add('opacity-0');
        modal.querySelector('div')?.classList.add('scale-95');
        setTimeout(() => {
            modal.classList.add('hidden');
        }, 200);
    }

    if (mainLogBtn) mainLogBtn.addEventListener('click', openModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeModal);
    
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });
    }

    if (decreaseBtn) {
        decreaseBtn.addEventListener('click', () => {
            let val = parseInt(servingInput.value) || 1;
            if (val > 1) {
                val--;
                servingInput.value = val;
                updateModalNutrition(val);
            }
        });
    }

    if (increaseBtn) {
        increaseBtn.addEventListener('click', () => {
            let val = parseInt(servingInput.value) || 1;
            val++;
            servingInput.value = val;
            updateModalNutrition(val);
        });
    }

    if (servingInput) {
        servingInput.addEventListener('input', (e) => {
            let val = parseInt(e.target.value) || 1;
            if (val < 1) val = 1;
            updateModalNutrition(val);
        });
    }

    if (logBtn) {
        logBtn.addEventListener('click', () => {
            const servings = parseInt(servingInput?.value) || 1;
            
            const existingLogs = JSON.parse(localStorage.getItem("nutriplan_food_log")) || [];
            existingLogs.unshift({
                id: `meal_${Date.now()}`,
                name: currentActiveMeal.title,
                brand: "Recipe",
                type: "Meal",
                loggedAt: new Date().toISOString(),
                nutrition: {
                    calories: currentActiveMeal.baseCalories * servings,
                    protein: currentActiveMeal.baseProtein * servings,
                    carbs: currentActiveMeal.baseCarbs * servings,
                    fat: currentActiveMeal.baseFat * servings
                }
            });
            localStorage.setItem("nutriplan_food_log", JSON.stringify(existingLogs));
            closeModal();
            renderFoodLog();

     
            if (typeof Swal !== "undefined") {
              Swal.fire({
                icon: 'success',
                title: 'Meal Logged!',
                text: `${currentActiveMeal.title} (${servings} serving${servings > 1 ? 's' : ''}) added to Food Log.`,
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 2500,
                timerProgressBar: true
              });
            }
        });
    }
});

function searchProduct() {
  const barcodeInput = document.getElementById("barcode-input");
  if (!barcodeInput) return;

  const barcode = barcodeInput.value.trim();

  if (!barcode) return;
  
  fetch(`https://world.openfoodfacts.org/api/v0/product/${barcode}.json`)
    .then((response) => response.json())
    .then((data) => {
      if (data.status === 1 && data.product) {
        renderProductsGrid([data.product]);
      }
    })
    .catch((error) => console.error("Error fetching product data:", error));
}

document.addEventListener("DOMContentLoaded", () => {
    let searchBtn = document.getElementById("search-product-btn");
    if (searchBtn) {
        searchBtn.addEventListener("click", searchProduct);
    }
});

async function performProductSearch() {
  const nameInput = document.getElementById("product-search-input");
  const barcodeInput = document.getElementById("barcode-input");
  
  const queryName = nameInput ? nameInput.value.trim() : "";
  const queryBarcode = barcodeInput ? barcodeInput.value.trim() : "";

  if (!queryName && !queryBarcode) return;

  let combinedProducts = [];

  try {
    if (queryBarcode) {
      const barcodeRes = await fetch(`https://world.openfoodfacts.org/api/v0/product/${queryBarcode}.json`);
      const barcodeData = await barcodeRes.json();
      if (barcodeData.status === 1 && barcodeData.product) {
        combinedProducts.push(barcodeData.product);
      }
    }

    if (queryName) {
      const nameRes = await fetch(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(queryName)}&search_simple=1&action=process&json=1`);
      const nameData = await nameRes.json();
      if (nameData.products && nameData.products.length > 0) {
        combinedProducts = [...combinedProducts, ...nameData.products];
      }
    }

    if (combinedProducts.length > 0) {
      renderProductsGrid(combinedProducts);
    }

  } catch (error) {
    console.error("Error fetching product data:", error);
  }
}

function renderProductsGrid(products) {
  const grid = document.getElementById("products-grid");
  const countText = document.getElementById("products-count");
  if (!grid) return;

  if (countText) {
    countText.textContent = `Found ${products.length} product(s)`;
  }

  grid.innerHTML = products.map(product => {
    const name = product.product_name || "Unknown Product";
    const brand = product.brands || "Unknown Brand";
    const image = product.image_url || "https://via.placeholder.com/150";
    const grade = (product.nutrition_grades || "e").toUpperCase();
    const kcal = product.nutriments?.["energy-kcal_100g"] || product.nutriments?.["energy-kcal"] || 0;
    const protein = product.nutriments?.proteins_100g || 0;
    const carbs = product.nutriments?.carbohydrates_100g || 0;
    const fat = product.nutriments?.fat_100g || 0;
    const sugar = product.nutriments?.sugars_100g || 0;

    return `
      <div class="product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group">
        <div class="relative h-40 bg-gray-100 flex items-center justify-center overflow-hidden">
          <img class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300" src="${image}" alt="${name}" loading="lazy" />
          <div class="absolute top-2 left-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded uppercase">
            Nutri-Score ${grade}
          </div>
        </div>
        <div class="p-4">
          <p class="text-xs text-emerald-600 font-semibold mb-1 truncate">${brand}</p>
          <h3 class="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-emerald-600 transition-colors">${name}</h3>
          <div class="flex items-center gap-3 text-xs text-gray-500 mb-3">
            <span>${Math.round(kcal)} kcal/100g</span>
          </div>
          <div class="grid grid-cols-4 gap-1 text-center">
            <div class="bg-emerald-50 rounded p-1.5">
              <p class="text-xs font-bold text-emerald-700">${protein}g</p>
              <p class="text-[10px] text-gray-500">Protein</p>
            </div>
            <div class="bg-blue-50 rounded p-1.5">
              <p class="text-xs font-bold text-blue-700">${carbs}g</p>
              <p class="text-[10px] text-gray-500">Carbs</p>
            </div>
            <div class="bg-purple-50 rounded p-1.5">
              <p class="text-xs font-bold text-purple-700">${fat}g</p>
              <p class="text-[10px] text-gray-500">Fat</p>
            </div>
            <div class="bg-orange-50 rounded p-1.5">
              <p class="text-xs font-bold text-orange-700">${sugar}g</p>
              <p class="text-[10px] text-gray-500">Sugar</p>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

document.addEventListener("DOMContentLoaded", () => {
  const searchBtn = document.getElementById("search-product-btn");
  const lookupBtn = document.getElementById("lookup-barcode-btn");

  if (searchBtn) searchBtn.addEventListener("click", performProductSearch);
  if (lookupBtn) lookupBtn.addEventListener("click", performProductSearch);

  document.querySelectorAll(".product-category-btn").forEach(btn => {
    btn.addEventListener("click", async () => {
      const category = btn.dataset.category;
      try {
        const res = await fetch(`https://world.openfoodfacts.org/category/${category}.json`);
        const data = await res.json();
        if (data.products) renderProductsGrid(data.products);
      } catch (err) {
        console.error("Failed to fetch category products:", err);
      }
    });
  });
});

document.addEventListener("DOMContentLoaded", () => {
  let activeProduct = null;
  const LOCAL_STORAGE_KEY = "nutriplan_food_log";

  const modal = document.getElementById("product-modal");
  const modalContent = document.getElementById("product-modal-content");

  function openProductModal(product) {
    if (!modal || !modalContent) return;
    activeProduct = product;

    const brandEl = document.getElementById("modal-product-brand");
    const titleEl = document.getElementById("modal-product-title");
    if (brandEl) brandEl.textContent = product.brand || "Brand";
    if (titleEl) titleEl.textContent = product.name || "Product Name";

    const imgEl = document.getElementById("modal-product-img");
    const placeholderEl = document.getElementById("modal-product-placeholder");
    if (imgEl && placeholderEl) {
      if (product.image) {
        imgEl.src = product.image;
        imgEl.classList.remove("hidden");
        placeholderEl.classList.add("hidden");
      } else {
        imgEl.classList.add("hidden");
        placeholderEl.classList.remove("hidden");
      }
    }

    modal.classList.remove("hidden");
    setTimeout(() => {
      modalContent.classList.remove("scale-95", "opacity-0");
      modalContent.classList.add("scale-100", "opacity-100");
    }, 10);
  }

  function closeProductModal() {
    if (!modal || !modalContent) return;
    modalContent.classList.remove("scale-100", "opacity-100");
    modalContent.classList.add("scale-95", "opacity-0");
    setTimeout(() => {
      modal.classList.add("hidden");
      activeProduct = null;
    }, 200);
  }

  function logProductToFoodLog(product) {
    if (!product) return;

    const existingLogs = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY)) || [];

    const logEntry = {
      id: product.id || `prod_${Date.now()}`,
      barcode: product.barcode || "",
      name: product.name,
      brand: product.brand || "",
      image: product.image || "",
      type: "Product",
      loggedAt: new Date().toISOString(),
      timestamp: Date.now(),
      nutrition: {
        calories: product.calories || 0,
        protein: product.protein || 0,
        carbs: product.carbs || 0,
        fat: product.fat || 0
      }
    };

    existingLogs.unshift(logEntry);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(existingLogs));
    closeProductModal();
    renderFoodLog();

    if (typeof Swal !== "undefined") {
      Swal.fire({
        icon: 'success',
        title: 'Product Added!',
        text: `${product.name} has been logged to your daily intake.`,
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 2500,
        timerProgressBar: true,
        customClass: {
          popup: 'rounded-2xl shadow-lg border border-gray-100'
        }
      });
    }
  }

  document.getElementById("modal-close-x")?.addEventListener("click", closeProductModal);
  document.getElementById("modal-close-btn")?.addEventListener("click", closeProductModal);
  document.getElementById("modal-log-btn")?.addEventListener("click", () => logProductToFoodLog(activeProduct));

  document.getElementById("products-grid")?.addEventListener("click", (e) => {
    const card = e.target.closest(".product-card");
    if (!card) return;

    openProductModal({
      id: card.dataset.barcode || `prod_${Date.now()}`,
      name: card.querySelector("h3")?.textContent?.trim() || "Product",
      brand: card.querySelector("p")?.textContent?.trim() || "Brand",
      image: card.querySelector("img")?.src || "",
      calories: 350,
      protein: 8.5,
      carbs: 45.2,
      fat: 12.3
    });
  });
});


const LOCAL_STORAGE_KEY = "nutriplan_food_log";

const TARGETS = {
  calories: 2000,
  protein: 50,
  carbs: 250,
  fat: 65
};

function formatTime(isoString) {
  if (!isoString) return "12:00 PM";
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return "12:00 PM";
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function groupFoodLogs(logs) {
  const groups = [];
  logs.forEach((item, originalIndex) => {
    const key = (item.id || item.barcode || item.name || "").toLowerCase().trim();
    const existing = groups.find((g) => g.key === key);

    if (existing) {
      existing.count += 1;
      existing.indices.push(originalIndex);
    } else {
      groups.push({
        key,
        name: item.name || "Unnamed Food",
        brand: item.brand || "Generic",
        type: item.type || "Product",
        loggedAt: item.loggedAt || new Date().toISOString(),
        nutrition: item.nutrition || { calories: 0, protein: 0, carbs: 0, fat: 0 },
        count: 1,
        indices: [originalIndex]
      });
    }
  });
  return groups;
}

function updateProgressBar(type, value, target, unit) {
  const percentage = Math.min(Math.round((value / target) * 100), 100);
  const containers = document.querySelectorAll("#foodlog-today-section .grid > div");

  containers.forEach((container) => {
    const label = container.querySelector("span");
    if (label && label.textContent.trim().toLowerCase() === type.toLowerCase()) {
      const valSpan = container.querySelector("span:last-child");
      const bar = container.querySelector(".rounded-full > div");

      if (valSpan) valSpan.textContent = `${Math.round(value)} / ${target} ${unit}`;
      if (bar) bar.style.width = `${percentage}%`;
    }
  });
}

function removeLogGroup(indicesStr, itemName = "Item") {
  const indicesToRemove = indicesStr.split(",").map((num) => parseInt(num, 10));
  let logs = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY)) || [];

  indicesToRemove
    .sort((a, b) => b - a)
    .forEach((idx) => {
      if (idx >= 0 && idx < logs.length) {
        logs.splice(idx, 1);
      }
    });

  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(logs));
  renderFoodLog();

  
  if (typeof Swal !== "undefined") {
    Swal.fire({
      icon: 'info',
      title: 'Item Removed',
      text: `${itemName} was removed from your log.`,
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 2500,
      timerProgressBar: true,
      customClass: {
        popup: 'rounded-2xl shadow-lg border border-gray-100'
      }
    });
  }
}

function clearAllLogs() {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify([]));
  renderFoodLog();

  
  if (typeof Swal !== "undefined") {
    Swal.fire({
      icon: 'warning',
      title: 'Log Cleared',
      text: 'All items have been deleted from your food log.',
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 2500,
      timerProgressBar: true,
      customClass: {
        popup: 'rounded-2xl shadow-lg border border-gray-100'
      }
    });
  }
}

function renderWeeklyOverview(allLogs) {
  const chartContainer = document.getElementById("weekly-chart");
  if (!chartContainer) return;

  chartContainer.className = "bg-white p-6 rounded-3xl border border-gray-100 shadow-sm";
  chartContainer.style.height = "auto";

  const days = [];
  const today = new Date();
  
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    days.push(d);
  }

  let totalWeeklyCals = 0;
  let totalWeeklyItems = 0;
  let daysOnGoalCount = 0;

  const daysHtml = days.map((dateObj, idx) => {
    const isToday = idx === 6;
    const dayName = dateObj.toLocaleDateString("en-US", { weekday: "short" });
    const dayNum = dateObj.getDate();

    const dayLogs = allLogs.filter((item) => {
      if (!item.loggedAt) return isToday;
      const logDate = new Date(item.loggedAt);
      return (
        logDate.getDate() === dateObj.getDate() &&
        logDate.getMonth() === dateObj.getMonth() &&
        logDate.getFullYear() === dateObj.getFullYear()
      );
    });

    const dayCals = dayLogs.reduce(
      (sum, item) => sum + (Number(item.nutrition?.calories) || 0),
      0
    );
    const dayItemCount = dayLogs.length;

    totalWeeklyCals += dayCals;
    totalWeeklyItems += dayItemCount;

    if (dayCals > 0 && dayCals <= TARGETS.calories) {
      daysOnGoalCount++;
    }

    const colBg = isToday ? "bg-indigo-50/80 rounded-2xl p-4 text-center" : "p-4 text-center rounded-2xl";
    const calsColor = dayCals > 0 ? "text-emerald-500 font-bold" : "text-gray-300 font-bold";

    return `
      <div class="flex-1 flex flex-col items-center justify-between ${colBg}">
        <div>
          <p class="text-xs font-medium text-gray-500">${dayName}</p>
          <p class="text-sm font-bold text-gray-900 mt-1">${dayNum}</p>
        </div>
        <div class="my-4">
          <p class="text-base ${calsColor}">${Math.round(dayCals)}</p>
          <p class="text-xs ${dayCals > 0 ? 'text-emerald-500/80' : 'text-gray-300'}">kcal</p>
        </div>
        <div>
          <p class="text-xs text-gray-400 font-medium">${dayItemCount > 0 ? `${dayItemCount} items` : ""}</p>
        </div>
      </div>
    `;
  }).join("");

  const weeklyAvg = Math.round(totalWeeklyCals / 7);

  chartContainer.innerHTML = `
    <div class="flex items-center gap-2.5 mb-6">
      <i class="fa-solid fa-calendar-days text-indigo-600 text-lg"></i>
      <h3 class="text-lg font-bold text-gray-900">Weekly Overview</h3>
    </div>
    <div class="grid grid-cols-7 gap-2 w-full">
      ${daysHtml}
    </div>
  `;

  let summarySection = document.getElementById("weekly-summary-cards");
  if (!summarySection && chartContainer.parentElement) {
    summarySection = document.createElement("div");
    summarySection.id = "weekly-summary-cards";
    chartContainer.parentElement.appendChild(summarySection);
  }

  if (summarySection) {
    summarySection.className = "grid grid-cols-1 md:grid-cols-3 gap-6 mt-6";
    summarySection.innerHTML = `
      <!-- Weekly Average Card -->
      <div class="bg-white rounded-3xl p-6 border border-gray-100 flex items-center gap-4 shadow-sm">
        <div class="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
          <i class="fa-solid fa-chart-line text-lg"></i>
        </div>
        <div>
          <p class="text-xs font-medium text-gray-500">Weekly Average</p>
          <p class="text-xl font-bold text-gray-900 mt-0.5">${weeklyAvg} kcal</p>
        </div>
      </div>

      <!-- Total Items Card -->
      <div class="bg-white rounded-3xl p-6 border border-gray-100 flex items-center gap-4 shadow-sm">
        <div class="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
          <i class="fa-solid fa-utensils text-lg"></i>
        </div>
        <div>
          <p class="text-xs font-medium text-gray-500">Total Items This Week</p>
          <p class="text-xl font-bold text-gray-900 mt-0.5">${totalWeeklyItems} items</p>
        </div>
      </div>

      <!-- Days On Goal Card -->
      <div class="bg-white rounded-3xl p-6 border border-gray-100 flex items-center gap-4 shadow-sm">
        <div class="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
          <i class="fa-solid fa-bullseye text-lg"></i>
        </div>
        <div>
          <p class="text-xs font-medium text-gray-500">Days On Goal</p>
          <p class="text-xl font-bold text-gray-900 mt-0.5">${daysOnGoalCount} / 7</p>
        </div>
      </div>
    `;
  }
}

function renderFoodLog() {
  const logs = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY)) || [];
  const loggedItemsContainer = document.getElementById("logged-items-list");
  const clearBtn = document.getElementById("clear-foodlog");

  const totals = logs.reduce(
    (acc, item) => {
      const n = item.nutrition || {};
      acc.calories += Number(n.calories) || 0;
      acc.protein += Number(n.protein) || 0;
      acc.carbs += Number(n.carbs) || 0;
      acc.fat += Number(n.fat) || 0;
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  updateProgressBar("calories", totals.calories, TARGETS.calories, "kcal");
  updateProgressBar("protein", totals.protein, TARGETS.protein, "g");
  updateProgressBar("carbs", totals.carbs, TARGETS.carbs, "g");
  updateProgressBar("fat", totals.fat, TARGETS.fat, "g");

  const groupedLogs = groupFoodLogs(logs);

  const countHeading = document.querySelector("#foodlog-today-section h4");
  if (countHeading) {
    countHeading.textContent = `Logged Items (${logs.length})`;
  }

  if (clearBtn) {
    clearBtn.style.display = logs.length > 0 ? "inline-flex" : "none";
  }

  if (loggedItemsContainer) {
    if (logs.length === 0) {
      loggedItemsContainer.innerHTML = `
        <div class="text-center py-12 text-gray-500">
          <div class="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
            <i class="fa-solid fa-utensils text-2xl text-gray-400"></i>
          </div>
          <h4 class="text-lg font-bold text-gray-800 mb-1">No food logged today</h4>
          <p class="text-sm text-gray-500 mb-6">Start tracking your nutrition by logging meals or scanning products</p>
          <div class="flex items-center justify-center gap-3 flex-wrap">
            <a href="index.html" class="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl font-semibold text-sm inline-flex items-center gap-2 transition-colors shadow-sm">
              <i class="fa-solid fa-plus"></i>
              Browse Recipes
            </a>
            <a href="Products_scanner.html" class="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-semibold text-sm inline-flex items-center gap-2 transition-colors shadow-sm">
              <i class="fa-solid fa-barcode"></i>
              Scan Product
            </a>
          </div>
        </div>
      `;
    } else {
      loggedItemsContainer.innerHTML = groupedLogs
        .map((item) => {
          const n = item.nutrition || {};
          const count = item.count;

          const totalCals = Math.round((n.calories || 0) * count);
          const totalProtein = Math.round((n.protein || 0) * count);
          const totalCarbs = Math.round((n.carbs || 0) * count);
          const totalFat = Math.round((n.fat || 0) * count);

          const timeStr = formatTime(item.loggedAt);
          const indicesAttr = item.indices.join(",");

          return `
          <div class="bg-gray-50/80 rounded-2xl p-4 flex items-center justify-between border border-gray-100 transition-all duration-200" style="background-color: #f9fafb; border-radius: 16px; padding: 16px; border: 1px solid #f3f4f6; margin-bottom: 12px;">
            
            <div class="flex items-center" style="display: flex; align-items: center; gap: 16px;">
              <div style="width: 48px; height: 48px; border-radius: 12px; background-color: #eff6ff; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                <i class="fa-solid fa-box" style="color: #2563eb; font-size: 18px; pointer-events: none;"></i>
              </div>
              <div>
                <div style="display: flex; align-items: center; gap: 8px;">
                  <h4 style="font-weight: 700; color: #111827; font-size: 16px; margin: 0;">${item.name}</h4>
                  ${
                    count > 1
                      ? `<span style="background-color: #e0e7ff; color: #4338ca; font-size: 11px; font-weight: 800; padding: 2px 8px; border-radius: 9999px;">x${count}</span>`
                      : ""
                  }
                </div>
                <p style="font-size: 13px; color: #6b7280; margin-top: 2px; margin-bottom: 0;">
                  <span>${item.brand}</span>
                  <span style="margin: 0 4px;">•</span>
                  <span style="color: #2563eb; font-weight: 500;">${item.type}</span>
                </p>
                <p style="font-size: 11px; color: #9ca3af; margin-top: 2px; margin-bottom: 0;">${timeStr}</p>
              </div>
            </div>

            <div style="display: flex; align-items: center; gap: 16px;">
              <div style="text-align: right; margin-right: 4px;">
                <span style="font-size: 20px; font-weight: 800; color: #111827; display: block; line-height: 1;">${totalCals}</span>
                <span style="font-size: 11px; color: #9ca3af; font-weight: 500; display: block; margin-top: 2px;">kcal</span>
              </div>

              <div style="display: flex; align-items: center; gap: 8px;">
                <span style="background-color: #eff6ff; color: #2563eb; font-size: 12px; font-weight: 700; padding: 5px 10px; border-radius: 8px; white-space: nowrap;">${totalProtein}g P</span>
                <span style="background-color: #fffbeb; color: #d97706; font-size: 12px; font-weight: 700; padding: 5px 10px; border-radius: 8px; white-space: nowrap;">${totalCarbs}g C</span>
                <span style="background-color: #faf5ff; color: #9333ea; font-size: 12px; font-weight: 700; padding: 5px 10px; border-radius: 8px; white-space: nowrap;">${totalFat}g F</span>
              </div>

              <button 
                data-indices="${indicesAttr}" 
                data-name="${item.name}"
                class="delete-log-btn" 
                title="Remove Entry"
                style="background: none; border: none; cursor: pointer; padding: 8px; color: #9ca3af; border-radius: 8px; transition: all 0.2s;"
              >
                <i class="fa-solid fa-trash" style="font-size: 14px; pointer-events: none;"></i>
              </button>
            </div>

          </div>
        `;
        })
        .join("");

      loggedItemsContainer.querySelectorAll(".delete-log-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          const indicesStr = btn.getAttribute("data-indices");
          const itemName = btn.getAttribute("data-name") || "Item";
          if (indicesStr) {
            removeLogGroup(indicesStr, itemName);
          }
        });
      });
    }
  }

  renderWeeklyOverview(logs);
}

function init() {
  renderFoodLog();

  const clearBtn = document.getElementById("clear-foodlog");
  if (clearBtn) {
    clearBtn.addEventListener("click", (e) => {
      e.preventDefault();
      clearAllLogs();
    });
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}


async function fetchProductsByCategory(categoryName) {
  try {
    const res = await fetch(`https://world.openfoodfacts.org/category/${encodeURIComponent(categoryName)}.json`);
    const data = await res.json();
    if (data.products) {
      renderProductsGrid(data.products);
    }
  } catch (err) {
    console.error("Failed to fetch category products:", err);
  }
}

async function fetchProductsByGrade(grade) {
  try {
    const url = grade 
      ? `https://world.openfoodfacts.org/nutrition-grade/${grade}.json`
      : `https://world.openfoodfacts.org/cgi/search.pl?search_simple=1&action=process&json=1`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.products) {
      renderProductsGrid(data.products);
    }
  } catch (err) {
    console.error("Failed to fetch graded products:", err);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  
  document.querySelectorAll(".product-category-btn").forEach(btn => {
    btn.addEventListener("click", async () => {
      
      let category = btn.dataset.category || btn.textContent.trim().toLowerCase();
      
      
      if (!category || category === "undefined") return; 

      try {
        const res = await fetch(`https://world.openfoodfacts.org/category/${category}.json`);
        const data = await res.json();
        if (data.products) renderProductsGrid(data.products);
      } catch (err) {
        console.error("Failed to fetch category products:", err);
      }
    });
  });

  
  document.querySelectorAll(".nutri-score-filter").forEach(btn => {
    btn.addEventListener("click", async () => {
      
      document.querySelectorAll(".nutri-score-filter").forEach(b => {
        b.classList.remove("bg-emerald-600", "text-white");
      });
      btn.classList.add("bg-emerald-600", "text-white");

      const grade = btn.dataset.grade;
      
      try {
        const url = grade 
          ? `https://world.openfoodfacts.org/nutrition-grade/${grade}.json`
          : `https://world.openfoodfacts.org/cgi/search.pl?search_simple=1&action=process&json=1`;
          
        const res = await fetch(url);
        const data = await res.json();
        if (data.products) renderProductsGrid(data.products);
      } catch (err) {
        console.error("Failed to fetch graded products:", err);
      }
    });
  });
});

function setupLayoutToggle() {
    const gridBtn = document.getElementById("grid-view-btn");
    const listBtn = document.getElementById("list-view-btn");

    if (!gridBtn || !listBtn) return;

    gridBtn.addEventListener("click", () => {
        const grid = document.querySelector("#all-recipies .grid-container");
        if (grid) {
      
            grid.className = "grid-container grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-4";
        }
      
        gridBtn.classList.add("bg-white", "shadow-sm", "text-gray-800");
        gridBtn.classList.remove("text-gray-400");
        listBtn.classList.remove("bg-white", "shadow-sm", "text-gray-800");
        listBtn.classList.add("text-gray-400");
    });

    listBtn.addEventListener("click", () => {
        const grid = document.querySelector("#all-recipies .grid-container");
        if (grid) {
            grid.className = "grid-container grid grid-cols-1 md:grid-cols-2 gap-6 mt-4";
        }
        listBtn.classList.add("bg-white", "shadow-sm", "text-gray-800");
        listBtn.classList.remove("text-gray-400");
        gridBtn.classList.remove("bg-white", "shadow-sm", "text-gray-800");
        gridBtn.classList.add("text-gray-400");
    });
}