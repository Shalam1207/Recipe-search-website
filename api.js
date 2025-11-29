const API_BASE = 'https://dummyjson.com/recipes';

// Fuzzy search helper - calculates similarity between two strings
function fuzzyMatch(str1, str2) {
    str1 = str1.toLowerCase();
    str2 = str2.toLowerCase();

    // Exact match
    if (str1 === str2) return 1.0;

    // Contains match
    if (str1.includes(str2) || str2.includes(str1)) return 0.8;

    // Levenshtein distance for fuzzy matching
    const len1 = str1.length;
    const len2 = str2.length;
    const matrix = [];

    for (let i = 0; i <= len1; i++) {
        matrix[i] = [i];
    }
    for (let j = 0; j <= len2; j++) {
        matrix[0][j] = j;
    }

    for (let i = 1; i <= len1; i++) {
        for (let j = 1; j <= len2; j++) {
            const cost = str1[i - 1] === str2[j - 1] ? 0 : 1;
            matrix[i][j] = Math.min(
                matrix[i - 1][j] + 1,
                matrix[i][j - 1] + 1,
                matrix[i - 1][j - 1] + cost
            );
        }
    }

    const distance = matrix[len1][len2];
    const maxLen = Math.max(len1, len2);
    return 1 - (distance / maxLen);
}

// Local Indian recipes database
const indianRecipes = [
    {
        id: 1001,
        name: "Maggi Masala",
        image: "images/maggi.png",
        ingredients: ["Maggi noodles", "Water", "Maggi masala", "Vegetables (optional)", "Butter"],
        instructions: ["Boil water in a pan", "Add Maggi noodles and masala", "Cook for 2 minutes", "Add butter and vegetables if desired", "Serve hot"],
        prepTimeMinutes: 5,
        cookTimeMinutes: 5,
        servings: 1,
        difficulty: "Easy",
        cuisine: "Indian",
        caloriesPerServing: 310,
        tags: ["Quick", "Indian", "Snack", "Vegetarian"],
        rating: 4.5,
        reviewCount: 1200
    },
    {
        id: 1002,
        name: "Kheer (Rice Pudding)",
        image: "images/kheer.png",
        ingredients: ["Basmati rice", "Milk", "Sugar", "Cardamom", "Saffron", "Almonds", "Pistachios"],
        instructions: ["Wash and soak rice for 30 minutes", "Boil milk in a heavy-bottomed pan", "Add rice and cook on low heat", "Stir frequently until rice is soft", "Add sugar, cardamom, and saffron", "Garnish with nuts and serve"],
        prepTimeMinutes: 10,
        cookTimeMinutes: 40,
        servings: 4,
        difficulty: "Medium",
        cuisine: "Indian",
        caloriesPerServing: 280,
        tags: ["Dessert", "Indian", "Sweet", "Vegetarian"],
        rating: 4.7,
        reviewCount: 850
    },
    {
        id: 1003,
        name: "Paneer Tikka",
        image: "images/paneer.png",
        ingredients: ["Paneer cubes", "Yogurt", "Ginger-garlic paste", "Tandoori masala", "Bell peppers", "Onions", "Lemon juice"],
        instructions: ["Mix yogurt with spices and ginger-garlic paste", "Marinate paneer cubes for 30 minutes", "Thread paneer and vegetables on skewers", "Grill or bake at 200°C for 15 minutes", "Serve with mint chutney"],
        prepTimeMinutes: 40,
        cookTimeMinutes: 15,
        servings: 4,
        difficulty: "Medium",
        cuisine: "Indian",
        caloriesPerServing: 220,
        tags: ["Appetizer", "Indian", "Vegetarian", "Grilled"],
        rating: 4.8,
        reviewCount: 950
    },
    {
        id: 1004,
        name: "Samosa",
        image: "images/samosa.png",
        ingredients: ["All-purpose flour", "Potatoes", "Peas", "Cumin seeds", "Garam masala", "Oil for frying"],
        instructions: ["Make dough with flour and water", "Prepare potato-pea filling with spices", "Roll dough into thin circles", "Fill and fold into triangular shape", "Deep fry until golden brown"],
        prepTimeMinutes: 30,
        cookTimeMinutes: 20,
        servings: 6,
        difficulty: "Medium",
        cuisine: "Indian",
        caloriesPerServing: 262,
        tags: ["Snack", "Indian", "Fried", "Vegetarian"],
        rating: 4.6,
        reviewCount: 1100
    },
    {
        id: 1005,
        name: "Biryani",
        image: "images/biryani.png",
        ingredients: ["Basmati rice", "Chicken/Vegetables", "Yogurt", "Onions", "Tomatoes", "Biryani masala", "Saffron", "Mint"],
        instructions: ["Marinate chicken with yogurt and spices", "Fry onions until golden", "Layer rice and chicken in a pot", "Add saffron milk and mint", "Cook on dum (steam) for 30 minutes"],
        prepTimeMinutes: 45,
        cookTimeMinutes: 45,
        servings: 6,
        difficulty: "Hard",
        cuisine: "Indian",
        caloriesPerServing: 420,
        tags: ["Main Course", "Indian", "Rice", "Spicy"],
        rating: 4.9,
        reviewCount: 2000
    },
    {
        id: 1006,
        name: "Dosa",
        image: "https://images.unsplash.com/photo-1630383249896-424e482df921?w=400",
        ingredients: ["Rice", "Urad dal", "Fenugreek seeds", "Salt", "Oil"],
        instructions: ["Soak rice and dal overnight", "Grind into smooth batter", "Ferment for 8-10 hours", "Heat tawa and spread batter thinly", "Cook until crispy and serve with chutney"],
        prepTimeMinutes: 600,
        cookTimeMinutes: 10,
        servings: 4,
        difficulty: "Medium",
        cuisine: "Indian",
        caloriesPerServing: 168,
        tags: ["Breakfast", "Indian", "South Indian", "Vegetarian", "Gluten-Free"],
        rating: 4.7,
        reviewCount: 1500
    }
];

const api = {
    async searchRecipes(query) {
        try {
            // Search in local Indian recipes first with fuzzy matching
            let localResults = [];
            if (query) {
                localResults = indianRecipes.filter(recipe => {
                    const nameMatch = fuzzyMatch(recipe.name, query);
                    const tagMatch = recipe.tags.some(tag => fuzzyMatch(tag, query) > 0.5);
                    const cuisineMatch = fuzzyMatch(recipe.cuisine, query);

                    return nameMatch > 0.4 || tagMatch || cuisineMatch > 0.5;
                }).map(recipe => ({
                    ...recipe,
                    matchScore: Math.max(
                        fuzzyMatch(recipe.name, query),
                        ...recipe.tags.map(tag => fuzzyMatch(tag, query))
                    )
                })).sort((a, b) => b.matchScore - a.matchScore);
            }

            // Also fetch from DummyJSON API
            const url = query
                ? `${API_BASE}/search?q=${encodeURIComponent(query)}`
                : API_BASE;

            const response = await fetch(url);
            let apiResults = [];
            if (response.ok) {
                const data = await response.json();
                apiResults = data.recipes || [];
            }

            // Combine results, prioritizing local Indian recipes
            const combined = [...localResults, ...apiResults];

            // Remove duplicates by ID
            const unique = combined.filter((recipe, index, self) =>
                index === self.findIndex(r => r.id === recipe.id)
            );

            return unique;
        } catch (error) {
            console.error('Error fetching recipes:', error);
            // Return local recipes on error
            return indianRecipes;
        }
    },

    async getRecipeById(id) {
        // Check local recipes first
        const localRecipe = indianRecipes.find(r => r.id === id);
        if (localRecipe) return localRecipe;

        try {
            const response = await fetch(`${API_BASE}/${id}`);
            if (!response.ok) throw new Error('Network response was not ok');
            return await response.json();
        } catch (error) {
            console.error('Error fetching recipe details:', error);
            return null;
        }
    },

    async getAllRecipes() {
        // Combine local and API recipes
        try {
            const response = await fetch(API_BASE);
            if (response.ok) {
                const data = await response.json();
                return [...indianRecipes, ...(data.recipes || [])];
            }
        } catch (error) {
            console.error('Error:', error);
        }
        return indianRecipes;
    }
};
