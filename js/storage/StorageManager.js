/**
 * StorageManager - Handles persistence using browser localStorage
 * 
 * Provides methods to save, load, and validate data in localStorage.
 */

export class StorageManager {
    constructor(storageKey) {
        this.storageKey = storageKey;
    }

    /**
     * Save data to localStorage
     * @param {Object} data - Data to save
     * @returns {boolean} Success status
     */
    save(data) {
        if (!this.isAvailable()) {
            throw new Error('localStorage unavailable');
        }

        if (!this.validateData(data)) {
            throw new Error('Invalid storage data');
        }

        try {
            localStorage.setItem(this.storageKey, JSON.stringify(data));
            return true;
        } catch (error) {
            if (this._isQuotaExceededError(error)) {
                throw new Error('Quota exceeded');
            }
            throw error;
        }
    }

    /**
     * Load data from localStorage
     * @returns {Object|null} Loaded data or null
     */
    load() {
        if (!this.isAvailable()) {
            return null;
        }

        const raw = localStorage.getItem(this.storageKey);

        if (raw === null) {
            return null;
        }

        try {
            const parsed = JSON.parse(raw);
            return this.validateData(parsed) ? parsed : null;
        } catch (error) {
            return null;
        }
    }

    /**
     * Clear all data from localStorage
     */
    clear() {
        if (!this.isAvailable()) {
            return;
        }

        localStorage.removeItem(this.storageKey);
    }

    /**
     * Check if localStorage is available
     * @returns {boolean} Availability status
     */
    isAvailable() {
        try {
            if (typeof localStorage === 'undefined' || localStorage === null) {
                return false;
            }

            const testKey = '__storage_test__';
            localStorage.setItem(testKey, '1');
            localStorage.removeItem(testKey);
            return true;
        } catch (error) {
            return false;
        }
    }

    /**
     * Check if there is space in localStorage
     * @returns {boolean} Space availability
     */
    hasSpace() {
        if (!this.isAvailable()) {
            return false;
        }

        try {
            const testKey = '__storage_space_test__';
            localStorage.setItem(testKey, 'test');
            localStorage.removeItem(testKey);
            return true;
        } catch (error) {
            return !this._isQuotaExceededError(error);
        }
    }

    /**
     * Validate data structure
     * @param {any} data - Data to validate
     * @returns {boolean} Validation result
     */
    validateData(data) {
        if (!data || typeof data !== 'object' || !Array.isArray(data.habits)) {
            return false;
        }

        return data.habits.every((habit) => this._isValidHabit(habit));
    }

    _isValidHabit(habit) {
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

        if (typeof createdAt !== 'string' || !this._isIsoTimestamp(createdAt)) {
            return false;
        }

        if (!Array.isArray(entries)) {
            return false;
        }

        return entries.every((entry) => this._isValidEntry(entry));
    }

    _isValidEntry(entry) {
        if (!entry || typeof entry !== 'object') {
            return false;
        }

        const { date, completed } = entry;

        return (
            typeof date === 'string' &&
            /^\d{4}-\d{2}-\d{2}$/.test(date) &&
            typeof completed === 'boolean'
        );
    }

    _isIsoTimestamp(value) {
        return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value);
    }

    _isQuotaExceededError(error) {
        if (!error) {
            return false;
        }

        return (
            error.name === 'QuotaExceededError' ||
            error.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
            error.code === 22 ||
            error.code === 1014
        );
    }
}
