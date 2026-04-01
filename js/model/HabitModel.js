/**
 * HabitModel - Core data model for habit tracking
 * 
 * Manages habits and entries, provides CRUD operations,
 * and calculates derived data like streaks and completion percentages.
 */

export class HabitModel {
    /**
     * Initialize the HabitModel with empty state
     * 
     * Data Structures:
     * - Habit: { id: string, name: string, createdAt: string, entries: HabitEntry[] }
     * - HabitEntry: { date: string, completed: boolean }
     * 
     * Requirements: 1.1, 1.4
     */
    constructor() {
        this.habits = [];
    }

    /**
     * Create a new habit
     * @param {string} name - The habit name
     * @returns {Object} The created habit
     * @throws {Error} If name is invalid
     */
    createHabit(name) {
        // Validate name: must be non-empty when trimmed and 1-100 characters
        const trimmedName = name.trim();
        
        if (trimmedName.length === 0) {
            throw new Error('Habit name cannot be empty');
        }
        
        if (trimmedName.length > 100) {
            throw new Error('Habit name cannot exceed 100 characters');
        }
        
        // Generate UUID v4 for habit ID
        const id = this._generateUUID();
        
        // Create habit with ISO 8601 timestamp
        const habit = {
            id,
            name: trimmedName,
            createdAt: new Date().toISOString(),
            entries: []
        };
        
        this.habits.push(habit);
        return habit;
    }
    
    /**
     * Generate a UUID v4
     * @private
     * @returns {string} UUID v4 string
     */
    _generateUUID() {
        // UUID v4 format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
        // where x is any hexadecimal digit and y is one of 8, 9, A, or B
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
            const r = Math.random() * 16 | 0;
            const v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    }

    /**
     * Delete a habit by ID
     * @param {string} habitId - The habit ID
     * @returns {boolean} Success status
     */
    deleteHabit(habitId) {
        const index = this.habits.findIndex(h => h.id === habitId);
        
        if (index === -1) {
            return false;
        }
        
        this.habits.splice(index, 1);
        return true;
    }

    /**
     * Get a habit by ID
     * @param {string} habitId - The habit ID
     * @returns {Object|null} The habit or null
     */
    getHabit(habitId) {
        const habit = this.habits.find(h => h.id === habitId);
        return habit || null;
    }

    /**
     * Get all habits
     * @returns {Array} Array of all habits
     */
    getAllHabits() {
        return [...this.habits];
    }

    /**
     * Mark a habit as complete for a specific date
     * @param {string} habitId - The habit ID
     * @param {Date} date - The date
     * Requirements: 2.1, 2.2
     */
    markComplete(habitId, date) {
        const habit = this.getHabit(habitId);
        
        if (!habit) {
            throw new Error('Habit not found');
        }
        
        // Convert date to ISO 8601 format (YYYY-MM-DD)
        const dateStr = this._formatDate(date);
        
        // Check if entry already exists for this date
        const existingEntry = habit.entries.find(entry => entry.date === dateStr);
        
        if (existingEntry) {
            // Update existing entry to completed
            existingEntry.completed = true;
        } else {
            // Create new entry
            habit.entries.push({
                date: dateStr,
                completed: true
            });
        }
    }

    /**
     * Mark a habit as incomplete for a specific date
     * @param {string} habitId - The habit ID
     * @param {Date} date - The date
     * Requirements: 2.3
     */
    markIncomplete(habitId, date) {
        const habit = this.getHabit(habitId);
        
        if (!habit) {
            throw new Error('Habit not found');
        }
        
        // Convert date to ISO 8601 format (YYYY-MM-DD)
        const dateStr = this._formatDate(date);
        
        // Remove entry for this date
        const index = habit.entries.findIndex(entry => entry.date === dateStr);
        
        if (index !== -1) {
            habit.entries.splice(index, 1);
        }
    }

    /**
     * Check if a habit is complete for a specific date
     * @param {string} habitId - The habit ID
     * @param {Date} date - The date
     * @returns {boolean} Completion status
     * Requirements: 2.1
     */
    isComplete(habitId, date) {
        const habit = this.getHabit(habitId);
        
        if (!habit) {
            return false;
        }
        
        // Convert date to ISO 8601 format (YYYY-MM-DD)
        const dateStr = this._formatDate(date);
        
        // Check if entry exists and is completed
        const entry = habit.entries.find(entry => entry.date === dateStr);
        return entry ? entry.completed : false;
    }
    
    /**
     * Format a Date object to ISO 8601 date string (YYYY-MM-DD)
     * @private
     * @param {Date} date - The date to format
     * @returns {string} ISO 8601 date string
     */
    _formatDate(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    /**
     * Calculate the current streak for a habit
     * @param {string} habitId - The habit ID
     * @returns {number} The streak count
     * Requirements: 3.1, 3.3, 3.4, 3.5
     */
    calculateStreak(habitId) {
        const habit = this.getHabit(habitId);
        
        if (!habit) {
            return 0;
        }
        
        // If no entries, streak is 0
        if (habit.entries.length === 0) {
            return 0;
        }
        
        // Start from today and count backwards
        let streak = 0;
        const today = new Date();
        
        // Check if today is complete - if not, streak is 0
        if (!this.isComplete(habitId, today)) {
            return 0;
        }
        
        // Count consecutive completed days from today backwards
        let currentDate = new Date(today);
        
        while (this.isComplete(habitId, currentDate)) {
            streak++;
            // Move to previous day
            currentDate.setDate(currentDate.getDate() - 1);
        }
        
        return streak;
    }

    /**
     * Get weekly completion data for a habit
     * @param {string} habitId - The habit ID
     * @returns {Array} Array of CompletionData objects for last 7 days
     * Requirements: 4.1, 4.2
     */
    getWeeklyCompletion(habitId) {
        const habit = this.getHabit(habitId);
        
        if (!habit) {
            throw new Error('Habit not found');
        }
        
        const completionData = [];
        const today = new Date();
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        
        // Generate data for last 7 days (including today)
        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            
            const dateStr = this._formatDate(date);
            const dayOfWeek = dayNames[date.getDay()];
            const completed = this.isComplete(habitId, date);
            
            completionData.push({
                date: dateStr,
                completed: completed,
                dayOfWeek: dayOfWeek
            });
        }
        
        return completionData;
    }

    /**
     * Get weekly completion percentage for a habit
     * @param {string} habitId - The habit ID
     * @returns {number} Percentage (0-100)
     * Requirements: 4.4
     */
    getWeeklyPercentage(habitId) {
        const weeklyData = this.getWeeklyCompletion(habitId);
        const completedDays = weeklyData.filter(day => day.completed).length;
        return Math.round((completedDays / 7) * 100);
    }

    /**
     * Load data into the model
     * @param {Object} data - Serialized data
     */
    loadData(data) {
        if (!data || typeof data !== 'object' || !Array.isArray(data.habits)) {
            throw new Error('Invalid habit data');
        }

        const habits = data.habits.map((habit) => {
            if (!this._isValidHabitData(habit)) {
                throw new Error('Invalid habit data');
            }

            return {
                id: habit.id,
                name: habit.name,
                createdAt: habit.createdAt,
                entries: habit.entries.map((entry) => ({
                    date: entry.date,
                    completed: Boolean(entry.completed),
                })),
            };
        });

        this.habits = habits;
    }

    /**
     * Export model data for storage
     * @returns {Object} Serialized data
     */
    exportData() {
        return {
            habits: this.habits.map((habit) => ({
                id: habit.id,
                name: habit.name,
                createdAt: habit.createdAt,
                entries: habit.entries.map((entry) => ({
                    date: entry.date,
                    completed: entry.completed,
                })),
            })),
        };
    }

    _isValidHabitData(habit) {
        if (!habit || typeof habit !== 'object') {
            return false;
        }

        const { id, name, createdAt, entries } = habit;

        if (typeof id !== 'string' || id.trim().length === 0) {
            return false;
        }

        if (typeof name !== 'string' || name.trim().length === 0 || name.length > 100) {
            return false;
        }

        if (typeof createdAt !== 'string' || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]{3}Z$/.test(createdAt)) {
            return false;
        }

        if (!Array.isArray(entries)) {
            return false;
        }

        return entries.every((entry) => {
            if (!entry || typeof entry !== 'object') {
                return false;
            }

            return (
                typeof entry.date === 'string' &&
                /^\d{4}-\d{2}-\d{2}$/.test(entry.date) &&
                typeof entry.completed === 'boolean'
            );
        });
    }
}
