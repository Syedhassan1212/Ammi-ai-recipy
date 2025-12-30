const API_URL = 'http://localhost:5000'; // Adjust if your backend port is different
let allIngredients = []; // Store ingredients locally for filtering
let currentFilter = 'all';

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    loadIngredients();
    loadHistory();
});

// --- Ingredients ---
async function loadIngredients() {
    try {
        const res = await fetch(`${API_URL}/ingredients`);
        allIngredients = await res.json();
        renderIngredients();
    } catch (err) {
        console.error('Error loading ingredients:', err);
    }
}

function setFilter(filter) {
    currentFilter = filter;

    // Update buttons
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`filter-${filter}`).classList.add('active');

    renderIngredients();
}

function handleSearch(val) {
    renderIngredients();
}

function renderIngredients() {
    const tbody = document.getElementById('ingredients-list');
    tbody.innerHTML = '';

    // --- Stats Calculation ---
    // 1. Pantry Count
    document.getElementById('stat-count').innerText = allIngredients.length;

    // 2. Waste Risk (Expiring <= 3 days)
    const today = new Date();
    const threeDaysFromNow = new Date();
    threeDaysFromNow.setDate(today.getDate() + 3);
    const expiringCount = allIngredients.filter(i => {
        const d = new Date(i.expiryDate);
        return d >= today && d <= threeDaysFromNow;
    }).length;
    const wasteRisk = allIngredients.length > 0 ? Math.round((expiringCount / allIngredients.length) * 100) : 0;
    document.getElementById('stat-waste').innerText = `${wasteRisk}%`;
    // -------------------------

    let displayList = allIngredients;

    // Filter Logic
    if (currentFilter === 'expiring') {
        displayList = allIngredients.filter(item => {
            const exp = new Date(item.expiryDate);
            return exp >= today && exp <= threeDaysFromNow;
        });
    }

    // Search Logic
    const searchTerm = document.getElementById('search-input').value.toLowerCase();
    if (searchTerm) {
        displayList = displayList.filter(item => item.name.toLowerCase().includes(searchTerm));
    }

    if (displayList.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;">No ingredients found matching filters.</td></tr>';
        return;
    }

    displayList.forEach(item => {
        const row = document.createElement('tr');
        const expiryDate = new Date(item.expiryDate).toLocaleDateString();

        row.innerHTML = `
            <td>
                <strong>${item.name}</strong><br>
                <span style="font-size:0.8rem; color:#888;">
                   Cal: ${item.calories || 0} | P: ${item.protein || 0}g
                </span>
            </td>
            <td>${item.quantity}</td>
            <td>${expiryDate}</td>
            <td>
                <button class="delete-btn" onclick="deleteIngredient('${item._id}')">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

async function addIngredient() {
    const name = document.getElementById('ing-name').value;
    const quantity = document.getElementById('ing-qty').value;
    const expiryDate = document.getElementById('ing-expiry').value;

    // Calories input removed per user request
    const protein = document.getElementById('ing-pro').value || 0;
    const carbs = document.getElementById('ing-carb').value || 0;
    const fat = document.getElementById('ing-fat').value || 0;

    if (!name || !quantity || !expiryDate) {
        alert('Please fill name, quantity and expiry');
        return;
    }

    try {
        const res = await fetch(`${API_URL}/ingredients`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name, quantity, expiryDate,
                protein, carbs, fat
            })
        });

        if (res.ok) {
            // Clear inputs
            document.querySelectorAll('input').forEach(input => input.value = '');
            loadIngredients(); // Refresh list
        } else {
            alert('Failed to add ingredient');
        }
    } catch (err) {
        console.error('Error adding ingredient:', err);
    }
}

async function deleteIngredient(id) {
    if (!confirm('Are you sure?')) return;

    try {
        await fetch(`${API_URL}/ingredients/${id}`, { method: 'DELETE' });
        loadIngredients();
    } catch (err) {
        console.error('Error deleting ingredient:', err);
    }
}

// --- Meal History ---
async function loadHistory() {
    try {
        const res = await fetch(`${API_URL}/meal_history`);
        const data = await res.json();
        renderHistory(data);
    } catch (err) {
        console.error('Error loading history:', err);
    }
}

function renderHistory(history) {
    const list = document.getElementById('history-list');
    list.innerHTML = '';

    // Stats: Meals cooked in last 7 days
    const today = new Date();
    const weekAgo = new Date();
    weekAgo.setDate(today.getDate() - 7);

    const weeklyMeals = history.filter(h => new Date(h.date) >= weekAgo);
    document.getElementById('stat-meals').innerText = weeklyMeals.length;

    history.forEach(entry => {
        const date = new Date(entry.date).toLocaleDateString();
        const meals = entry.meals.join(', ');

        const li = document.createElement('li');
        li.innerHTML = `
            <span>${meals}</span>
            <span class="history-date">${date}</span>
        `;
        list.appendChild(li);
    });
}

async function addMeal() {
    const mealName = document.getElementById('meal-name').value;
    if (!mealName) return;

    try {
        const res = await fetch(`${API_URL}/meal_history`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ meals: [mealName], date: new Date() })
        });

        if (res.ok) {
            document.getElementById('meal-name').value = '';
            loadHistory();
        }
    } catch (err) {
        console.error('Error adding meal:', err);
    }
}

// --- Suggestions ---
async function getSuggestions() {
    const loading = document.getElementById('loading');
    const list = document.getElementById('suggestions-list');
    const customRequest = document.getElementById('custom-request').value;

    loading.classList.remove('hidden');
    list.innerHTML = ''; // Clear previous

    try {
        const url = new URL(`${API_URL}/suggestions`);
        if (customRequest) {
            url.searchParams.append('customRequest', customRequest);
        }

        const res = await fetch(url);
        const suggestions = await res.json();

        loading.classList.add('hidden');
        renderSuggestions(suggestions);
    } catch (err) {
        console.error('Error getting suggestions:', err);
        loading.classList.add('hidden');
        list.innerHTML = '<div class="error">Failed to get suggestions from Ammi (API Error).</div>';
    }
}

function renderSuggestions(suggestions) {
    const list = document.getElementById('suggestions-list');

    if (!Array.isArray(suggestions) || suggestions.length === 0) {
        list.innerHTML = '<div>No suggestions found. Try adding some ingredients!</div>';
        return;
    }

    suggestions.forEach(recipe => {
        const card = document.createElement('div');
        card.className = 'recipe-card';

        const nutritionHtml = recipe.nutrition ? `
            <div class="recipe-nutrition">
                <span class="nutri-tag tag-cals">🔥 ${recipe.nutrition.calories} kcal</span>
                <span class="nutri-tag tag-pro">💪 P: ${recipe.nutrition.protein}g</span>
                <span class="nutri-tag tag-carb">🍞 C: ${recipe.nutrition.carbs}g</span>
                <span class="nutri-tag tag-fat">🥑 F: ${recipe.nutrition.fat}g</span>
            </div>
        ` : '';

        const scoreHtml = recipe.scores ? `
            <div style="margin-top:10px; display:flex; gap:10px;">
                <span class="nutri-tag" style="background:#dcfce7; color:#166534;">💚 Health Score: ${recipe.scores.health}/10</span>
                <span class="nutri-tag" style="background:#fef9c3; color:#854d0e;">♻️ Waste Score: ${recipe.scores.waste_saver}/10</span>
            </div>
        ` : '';

        card.innerHTML = `
            <h3>${recipe.title}</h3>
            <div class="recipe-meta">${recipe.match_reason || ''}</div>
            <p>${recipe.description}</p>
            <div class="recipe-ingredients">
                <strong>Ingredients:</strong><br>
                ${recipe.ingredients ? recipe.ingredients.join(', ') : 'N/A'}
            </div>
            ${nutritionHtml}
            ${scoreHtml}
        `;
        list.appendChild(card);
    });
}
