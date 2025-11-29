const ui = {
    elements: {
        recipeGrid: document.getElementById('recipe-grid'),
        modal: document.getElementById('recipe-modal'),
        modalBody: document.getElementById('modal-body'),
        closeModalBtn: document.getElementById('close-modal'),
        recentSearches: document.getElementById('recent-searches'),
        themeToggle: document.getElementById('theme-toggle'),
    },

    init() {
        this.elements.closeModalBtn.addEventListener('click', () => this.closeModal());
        window.addEventListener('click', (e) => {
            if (e.target === this.elements.modal) this.closeModal();
        });

        // Theme toggle logic
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
        this.elements.themeToggle.textContent = savedTheme === 'dark' ? '☀️' : '🌙';

        this.elements.themeToggle.addEventListener('click', () => {
            const current = document.documentElement.getAttribute('data-theme');
            const newTheme = current === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            this.elements.themeToggle.textContent = newTheme === 'dark' ? '☀️' : '🌙';
        });
    },

    renderRecipes(recipes) {
        const welcomeScreen = document.getElementById('welcome-screen');

        if (recipes.length === 0) {
            this.elements.recipeGrid.innerHTML = '<div class="placeholder-message">No recipes found. Try different keywords!</div>';
            return;
        }

        // Hide welcome screen when showing recipes
        if (welcomeScreen) {
            welcomeScreen.style.display = 'none';
        }

        // Clear existing content except welcome screen
        const existingCards = this.elements.recipeGrid.querySelectorAll('.recipe-card');
        existingCards.forEach(card => card.remove());

        recipes.forEach(recipe => {
            const card = document.createElement('div');
            card.className = 'recipe-card';
            card.tabIndex = 0;

            const totalTime = (recipe.prepTimeMinutes || 0) + (recipe.cookTimeMinutes || 0);

            card.innerHTML = `
                <img src="${recipe.image}" alt="${recipe.name}" class="recipe-image" loading="lazy">
                <div class="recipe-content">
                    <h3 class="recipe-title">${recipe.name}</h3>
                    <div class="recipe-info">
                        <span>⏱️ ${totalTime} min</span>
                        <span>🔥 ${recipe.caloriesPerServing} kcal</span>
                    </div>
                    <div class="recipe-tags">
                        ${recipe.tags.slice(0, 3).map(tag => `<span class="tag">${tag}</span>`).join('')}
                    </div>
                </div>
            `;

            card.addEventListener('click', () => this.openRecipeModal(recipe));
            card.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.openRecipeModal(recipe);
            });

            this.elements.recipeGrid.appendChild(card);
        });
    },

    openRecipeModal(recipe) {
        const isFav = this.isFavorite(recipe.id);
        const totalTime = (recipe.prepTimeMinutes || 0) + (recipe.cookTimeMinutes || 0);

        this.elements.modalBody.innerHTML = `
            <img src="${recipe.image}" alt="${recipe.name}" class="modal-header-img">
            <div class="modal-body-content">
                <h2 class="modal-title">${recipe.name}</h2>
                <div class="modal-meta">
                    <span>⏱️ ${totalTime} min</span>
                    <span>🍽️ ${recipe.servings} Servings</span>
                    <span>🔥 ${recipe.caloriesPerServing} kcal</span>
                    <span>⭐ ${recipe.rating} (${recipe.reviewCount})</span>
                </div>
                
                <h3>Ingredients</h3>
                <ul class="ingredients-list">
                    ${recipe.ingredients.map(ing => `<li>${ing}</li>`).join('')}
                </ul>

                <h3>Instructions</h3>
                <ol class="instructions-list">
                    ${recipe.instructions.map(step => `<li>${step}</li>`).join('')}
                </ol>

                <button class="fav-btn ${isFav ? 'active' : ''}" id="fav-btn" data-id="${recipe.id}">
                    ${isFav ? '❤️ Remove from Favorites' : '🤍 Add to Favorites'}
                </button>
            </div>
        `;

        // Bind Favorite Button
        const favBtn = document.getElementById('fav-btn');
        favBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleFavorite(recipe, favBtn);
        });

        this.elements.modal.classList.add('active');
        this.elements.modal.setAttribute('aria-hidden', 'false');
        this.elements.closeModalBtn.focus();
    },

    closeModal() {
        this.elements.modal.classList.remove('active');
        this.elements.modal.setAttribute('aria-hidden', 'true');
    },

    renderRecentSearches(searches, onSearch, onDelete) {
        this.elements.recentSearches.innerHTML = '';
        searches.forEach(term => {
            const chip = document.createElement('span');
            chip.className = 'chip';

            const text = document.createElement('span');
            text.textContent = term;
            text.onclick = () => onSearch(term);

            const closeBtn = document.createElement('span');
            closeBtn.className = 'chip-close';
            closeBtn.innerHTML = '&times;';
            closeBtn.title = 'Remove search';
            closeBtn.onclick = (e) => {
                e.stopPropagation();
                onDelete(term);
            };

            chip.appendChild(text);
            chip.appendChild(closeBtn);
            this.elements.recentSearches.appendChild(chip);
        });
    },

    // Favorites Logic Helper (could be in app.js but UI needs it for rendering button state)
    isFavorite(id) {
        const favs = JSON.parse(localStorage.getItem('favorites') || '[]');
        return favs.some(r => r.id === id);
    },

    toggleFavorite(recipe, btn) {
        let favs = JSON.parse(localStorage.getItem('favorites') || '[]');
        const index = favs.findIndex(r => r.id === recipe.id);

        if (index === -1) {
            favs.push(recipe);
            btn.textContent = '❤️ Remove from Favorites';
            btn.classList.add('active');
        } else {
            favs.splice(index, 1);
            btn.textContent = '🤍 Add to Favorites';
            btn.classList.remove('active');
        }

        localStorage.setItem('favorites', JSON.stringify(favs));

        // Dispatch event if we want to update other views (like a favorites tab if we had one)
        window.dispatchEvent(new CustomEvent('favoritesUpdated'));
    }
};

ui.init();
