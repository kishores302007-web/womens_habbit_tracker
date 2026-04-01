/**
 * FoodSuggestionEngine - Rule-based food suggestions based on habits
 *
 * This engine analyzes habits, streaks, and completion patterns
 * to suggest healthy food options in a lightweight, AI-inspired way.
 */
export class FoodSuggestionEngine {
    constructor(model) {
        this.model = model;
        this.keywordSuggestions = [
            {
                keywords: ['gym', 'workout', 'exercise'],
                foods: ['Protein shake', 'Eggs', 'Grilled chicken', 'Greek yogurt'],
            },
            {
                keywords: ['study', 'read', 'focus'],
                foods: ['Nuts', 'Blueberries', 'Dark chocolate', 'Green tea'],
            },
            {
                keywords: ['sleep', 'rest'],
                foods: ['Banana', 'Almond milk', 'Chamomile tea'],
            },
            {
                keywords: ['drink water', 'hydrate'],
                foods: ['Coconut water', 'Watermelon', 'Cucumber'],
            },
        ];
        this.rewardFoods = ['Smoothie bowl', 'Avocado toast'];
    }

    getSuggestions() {
        const habits = this.model.getAllHabits();
        if (!Array.isArray(habits) || habits.length === 0) {
            return [];
        }

        const suggestions = habits.flatMap((habit) => this.getSuggestionsForHabit(habit));
        return [...new Set(suggestions)];
    }

    getSuggestionsForHabit(habit) {
        if (!habit || typeof habit.name !== 'string') {
            return [];
        }

        const normalizedName = habit.name.toLowerCase();
        const completedToday = this.model.isComplete(habit.id, new Date());
        const streak = this.model.calculateStreak(habit.id);
        const suggestions = [];

        this.keywordSuggestions.forEach((mapping) => {
            const matches = mapping.keywords.some((keyword) => normalizedName.includes(keyword));
            if (matches) {
                suggestions.push(...mapping.foods);
            }
        });

        if (streak >= 3) {
            suggestions.push(...this.rewardFoods);
        }

        if (suggestions.length > 0 && completedToday && streak < 3) {
            // Encourage continued consistency with a light boost even when streak is not yet long.
            suggestions.push('Fresh fruit bowl');
        }

        return [...new Set(suggestions)];
    }
}
