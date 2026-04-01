/**
 * ViewController - Coordinates user interactions and updates
 * 
 * Handles events, updates the model, triggers view rendering,
 * and manages storage operations.
 */

import { ViewRenderer } from '../view/ViewRenderer.js';

export class ViewController {
    constructor(model, storage) {
        this.model = model;
        this.storage = storage;
        this.renderer = new ViewRenderer();
        this.root = document.getElementById('app') || document.body;
        this.foodEngine = null;
    }

    setFoodEngine(foodEngine) {
        this.foodEngine = foodEngine;
    }

    /**
     * Initialize the application
     */
    init() {
        if (this.storage.isAvailable()) {
            const savedData = this.storage.load();
            if (savedData) {
                try {
                    this.model.loadData(savedData);
                } catch (error) {
                    this.storage.clear();
                    this.showError('Saved data was corrupted and has been reset.');
                }
            } else {
                this.seedSampleHabits();
            }
        } else {
            this.showError('Storage unavailable. Progress will not persist between sessions.');
            this.seedSampleHabits();
        }

        this.renderHabitList();

        this.root.addEventListener('submit', (event) => {
            if (event.target && event.target.id === 'habit-form') {
                event.preventDefault();
                const input = event.target.querySelector('[name="habitName"]');
                if (input) {
                    this.handleCreateHabit(input.value);
                }
            }
        });

        this.root.addEventListener('click', (event) => {
            const button = event.target.closest('[data-action]');
            if (!button) {
                return;
            }

            const action = button.dataset.action;
            const habitId = button.dataset.habitId;

            if (action === 'delete-habit' && habitId) {
                this.handleDeleteHabit(habitId);
            }

            if (action === 'toggle-complete' && habitId) {
                const date = button.dataset.date ? new Date(button.dataset.date) : new Date();
                this.handleToggleComplete(habitId, date);
            }
        });
    }

    /**
     * Handle creating a new habit
     * @param {string} name - The habit name
     */
    handleCreateHabit(name) {
        try {
            this.model.createHabit(name);
            this.saveModel();
            this.renderHabitList();
            this.showSuccess('Habit created successfully.');
        } catch (error) {
            this.showError(error.message);
        }
    }

    /**
     * Handle deleting a habit
     * @param {string} habitId - The habit ID
     */
    handleDeleteHabit(habitId) {
        const deleted = this.model.deleteHabit(habitId);
        if (deleted) {
            this.saveModel();
            this.renderHabitList();
            this.showSuccess('Habit deleted successfully.');
        } else {
            this.showError('Habit not found.');
        }
    }

    /**
     * Handle toggling habit completion
     * @param {string} habitId - The habit ID
     * @param {Date} date - The date
     */
    handleToggleComplete(habitId, date) {
        if (this.model.isComplete(habitId, date)) {
            this.model.markIncomplete(habitId, date);
        } else {
            this.model.markComplete(habitId, date);
        }

        this.saveModel();
        this.renderHabitList();
    }

    /**
     * Render the habit list
     */
    renderHabitList() {
        const habits = this.model.getAllHabits().map((habit) => ({
            ...habit,
            isCompleteToday: this.model.isComplete(habit.id, new Date()),
            streak: this.model.calculateStreak(habit.id),
            weeklyCompletion: this.model.getWeeklyPercentage(habit.id),
        }));

        this.renderer.renderHabitList(habits);
        this.renderWeeklyView();

        if (this.foodEngine) {
            const suggestions = this.foodEngine.getSuggestions();
            this.renderer.renderFoodSuggestions(suggestions);
        }
    }

    /**
     * Render the weekly view
     */
    renderWeeklyView() {
        const habits = this.model.getAllHabits();
        this.renderer.renderWeeklyCalendar(habits, new Date());
    }

    /**
     * Show an error message
     * @param {string} message - Error message
     */
    showError(message) {
        this._renderMessage('danger', message);
    }

    /**
     * Show a success message
     * @param {string} message - Success message
     */
    showSuccess(message) {
        this._renderMessage('success', message);
    }

    _renderMessage(type, message) {
        const existing = this.root.querySelector('.alert');
        if (existing) {
            existing.remove();
        }

        const alert = document.createElement('div');
        alert.className = `alert alert-${type} alert-dismissible fade show`;
        alert.setAttribute('role', 'alert');
        alert.textContent = message;

        const closeButton = document.createElement('button');
        closeButton.type = 'button';
        closeButton.className = 'btn-close';
        closeButton.setAttribute('data-bs-dismiss', 'alert');
        closeButton.setAttribute('aria-label', 'Close');

        alert.appendChild(closeButton);
        this.root.prepend(alert);

        setTimeout(() => {
            if (alert.parentNode) {
                alert.parentNode.removeChild(alert);
            }
        }, 4000);
    }

    saveModel() {
        try {
            if (this.storage.isAvailable()) {
                this.storage.save(this.model.exportData());
            }
        } catch (error) {
            console.error('Failed to save model:', error);
        }
    }

    seedSampleHabits() {
        if (this.model.getAllHabits().length > 0) {
            return;
        }

        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(today.getDate() - 1);

        const twoDaysAgo = new Date(today);
        twoDaysAgo.setDate(today.getDate() - 2);

        const sampleHabits = [
            {
                name: 'Gym workout',
                entries: [today, yesterday, twoDaysAgo],
            },
            {
                name: 'Study session',
                entries: [today],
            },
            {
                name: 'Drink water daily',
                entries: [today, yesterday],
            },
            {
                name: 'Sleep early',
                entries: [],
            },
        ];

        sampleHabits.forEach((sample) => {
            const habit = this.model.createHabit(sample.name);
            sample.entries.forEach((date) => this.model.markComplete(habit.id, date));
        });

        this.saveModel();
    }
}
