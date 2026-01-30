/**
 * StateManager.js - localStorage Wrapper for State Persistence
 * 
 * Manages all application state using localStorage
 * Provides a clean API for saving and loading data
 * 
 * Usage:
 *   StateManager.save('os-version', 'xp');
 *   const version = StateManager.load('os-version');
 *   StateManager.remove('notepad-content');
 *   StateManager.clear();
 */

const StateManager = {
    // Prefix for all localStorage keys to avoid conflicts
    prefix: 'kairos_',

    /**
     * Save data to localStorage
     * @param {string} key - Storage key
     * @param {*} value - Value to store (will be JSON stringified)
     * @returns {boolean} - Success status
     */
    save(key, value) {
        try {
            const prefixedKey = this.prefix + key;
            const jsonValue = JSON.stringify(value);
            localStorage.setItem(prefixedKey, jsonValue);

            // Publish event for debug tracking
            if (typeof EventBus !== 'undefined' && EventBus.publish) {
                EventBus.publish('state.saved', { key, value });
            }

            return true;
        } catch (error) {
            console.error(`[StateManager] Error saving ${key}:`, error);
            return false;
        }
    },

    /**
     * Load data from localStorage
     * @param {string} key - Storage key
     * @param {*} defaultValue - Default value if key doesn't exist
     * @returns {*} - Stored value or default
     */
    load(key, defaultValue = null) {
        try {
            const prefixedKey = this.prefix + key;
            const jsonValue = localStorage.getItem(prefixedKey);

            if (jsonValue === null) {
                return defaultValue;
            }

            return JSON.parse(jsonValue);
        } catch (error) {
            console.error(`[StateManager] Error loading ${key}:`, error);
            return defaultValue;
        }
    },

    /**
     * Remove data from localStorage
     * @param {string} key - Storage key
     * @returns {boolean} - Success status
     */
    remove(key) {
        try {
            const prefixedKey = this.prefix + key;
            localStorage.removeItem(prefixedKey);

            if (typeof EventBus !== 'undefined' && EventBus.publish) {
                EventBus.publish('state.removed', { key });
            }

            return true;
        } catch (error) {
            console.error(`[StateManager] Error removing ${key}:`, error);
            return false;
        }
    },

    /**
     * Check if key exists in localStorage
     * @param {string} key - Storage key
     * @returns {boolean} - True if key exists
     */
    exists(key) {
        const prefixedKey = this.prefix + key;
        return localStorage.getItem(prefixedKey) !== null;
    },

    /**
     * Get all keys stored by KairoOS
     * @returns {array} - Array of keys (without prefix)
     */
    getAllKeys() {
        const keys = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key.startsWith(this.prefix)) {
                keys.push(key.substring(this.prefix.length));
            }
        }
        return keys;
    },

    /**
     * Get all data stored by KairoOS
     * @returns {object} - Object with all key-value pairs
     */
    getAllData() {
        const data = {};
        const keys = this.getAllKeys();

        keys.forEach(key => {
            data[key] = this.load(key);
        });

        return data;
    },

    /**
     * Clear all KairoOS data from localStorage
     * @returns {boolean} - Success status
     */
    clear() {
        try {
            const keys = this.getAllKeys();
            keys.forEach(key => {
                this.remove(key);
            });

            if (typeof EventBus !== 'undefined' && EventBus.publish) {
                EventBus.publish('state.cleared', {});
            }

            console.log('[StateManager] All data cleared');
            return true;
        } catch (error) {
            console.error('[StateManager] Error clearing data:', error);
            return false;
        }
    },

    /**
     * Get storage usage information
     * @returns {object} - Storage stats
     */
    getStorageInfo() {
        const keys = this.getAllKeys();
        let totalSize = 0;

        keys.forEach(key => {
            const value = localStorage.getItem(this.prefix + key);
            totalSize += value ? value.length : 0;
        });

        return {
            keys: keys.length,
            sizeBytes: totalSize,
            sizeKB: (totalSize / 1024).toFixed(2),
            sizeMB: (totalSize / 1024 / 1024).toFixed(2)
        };
    },

    /**
     * Export all data as JSON
     * @returns {string} - JSON string of all data
     */
    exportData() {
        const data = this.getAllData();
        return JSON.stringify(data, null, 2);
    },

    /**
     * Import data from JSON
     * @param {string} jsonString - JSON string to import
     * @returns {boolean} - Success status
     */
    importData(jsonString) {
        try {
            const data = JSON.parse(jsonString);

            Object.keys(data).forEach(key => {
                this.save(key, data[key]);
            });

            console.log('[StateManager] Data imported successfully');
            return true;
        } catch (error) {
            console.error('[StateManager] Error importing data:', error);
            return false;
        }
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = StateManager;
}

/**
 * Standard KairoOS State Keys:
 * 
 * - os-version: Current OS version (xp, win7, win10, win11)
 * - previous-os-version: Previous OS version (for rollback)
 * - first-boot: Boolean indicating if this is first boot
 * - onboarding-completed: Boolean for onboarding status
 * - achievements: Array of unlocked achievement IDs
 * - notepad-content: Notepad app text content
 * - paint-drawing: Paint app canvas data
 * - calculator-history: Calculator history
 * - window-positions: Object storing window positions
 * - desktop-icons: Custom desktop icon positions
 * - theme-preference: User theme preference
 * - debug-mode: Debug mode enabled status
 */
