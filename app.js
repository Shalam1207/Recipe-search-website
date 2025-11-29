document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    const cuisineFilter = document.getElementById('cuisine-filter');
    const dietFilter = document.getElementById('diet-filter');
    const timeFilter = document.getElementById('time-filter');

    let currentRecipes = [];

    // Load initial data (optional, or just show empty state)
    // api.getAllRecipes().then(recipes => {
    //     currentRecipes = recipes;
    //     ui.renderRecipes(recipes);
    // });

    // Load recent searches
    loadRecentSearches();

    // Welcome screen category buttons
    document.querySelectorAll('.category-btn, .popular-tag').forEach(btn => {
        btn.addEventListener('click', () => {
            const searchTerm = btn.getAttribute('data-search');
            searchInput.value = searchTerm;
            handleSearch();
        });
    });

    // Event Listeners
    searchBtn.addEventListener('click', handleSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });

    [cuisineFilter, dietFilter, timeFilter].forEach(filter => {
        filter.addEventListener('change', applyFilters);
    });

    async function handleSearch() {
        const query = searchInput.value.trim();
        if (!query) return;

        saveRecentSearch(query);

        // Show loading state if needed (ui.showLoading())

        const recipes = await api.searchRecipes(query);
        currentRecipes = recipes;
        applyFilters(); // Apply any selected filters to the new search results
    }

    function applyFilters() {
        let filtered = [...currentRecipes];

        const cuisine = cuisineFilter.value;
        const diet = dietFilter.value; // Note: DummyJSON tags might be mixed
        const maxTime = timeFilter.value;

        if (cuisine) {
            filtered = filtered.filter(r => r.cuisine === cuisine || r.tags.includes(cuisine));
        }

        if (diet) {
            // DummyJSON uses tags like 'Vegetarian', 'Gluten-Free'
            filtered = filtered.filter(r => r.tags.includes(diet));
        }

        if (maxTime) {
            filtered = filtered.filter(r => {
                const total = (r.prepTimeMinutes || 0) + (r.cookTimeMinutes || 0);
                return total <= parseInt(maxTime);
            });
        }

        ui.renderRecipes(filtered);
    }

    function saveRecentSearch(term) {
        let searches = JSON.parse(localStorage.getItem('recentSearches') || '[]');
        if (!searches.includes(term)) {
            searches.unshift(term);
            if (searches.length > 5) searches.pop();
            localStorage.setItem('recentSearches', JSON.stringify(searches));
            loadRecentSearches();
        }
    }

    function loadRecentSearches() {
        const searches = JSON.parse(localStorage.getItem('recentSearches') || '[]');
        ui.renderRecentSearches(
            searches,
            (term) => {
                searchInput.value = term;
                handleSearch();
            },
            (termToDelete) => {
                const updatedSearches = searches.filter(t => t !== termToDelete);
                localStorage.setItem('recentSearches', JSON.stringify(updatedSearches));
                loadRecentSearches();
            }
        );
    }
});
