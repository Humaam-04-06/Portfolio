/**
 * EventBus.js - Global Publish/Subscribe Event System
 * 
 * CRITICAL COMPONENT - This is the backbone of KairoOS architecture
 * Decouples components and prevents tight coupling
 * 
 * Usage:
 *   EventBus.subscribe('os.boot.complete', (data) => { ... });
 *   EventBus.publish('os.boot.complete', { version: 'xp' });
 *   EventBus.unsubscribe('os.boot.complete', callback);
 */

const EventBus = {
    // Storage for all event listeners
    events: {},
    
    // Enable debug logging
    debugMode: false,
    
    // Event history (for debug panel)
    eventHistory: [],
    maxHistorySize: 50,

    /**
     * Subscribe to an event
     * @param {string} event - Event name
     * @param {function} callback - Function to call when event is published
     * @returns {function} - Unsubscribe function
     */
    subscribe(event, callback) {
        if (!this.events[event]) {
            this.events[event] = [];
        }
        
        this.events[event].push(callback);
        
        if (this.debugMode) {
            console.log(`[EventBus] Subscribed to: ${event}`);
        }
        
        // Return unsubscribe function for convenience
        return () => this.unsubscribe(event, callback);
    },

    /**
     * Publish an event
     * @param {string} event - Event name
     * @param {*} data - Data to pass to subscribers
     */
    publish(event, data = null) {
        if (!this.events[event]) {
            if (this.debugMode) {
                console.warn(`[EventBus] No subscribers for: ${event}`);
            }
            return;
        }
        
        // Log to history
        this.addToHistory(event, data);
        
        if (this.debugMode) {
            console.log(`[EventBus] Publishing: ${event}`, data);
        }
        
        // Call all subscribers
        this.events[event].forEach(callback => {
            try {
                callback(data);
            } catch (error) {
                console.error(`[EventBus] Error in subscriber for ${event}:`, error);
            }
        });
    },

    /**
     * Unsubscribe from an event
     * @param {string} event - Event name
     * @param {function} callback - Callback to remove
     */
    unsubscribe(event, callback) {
        if (!this.events[event]) {
            return;
        }
        
        this.events[event] = this.events[event].filter(cb => cb !== callback);
        
        if (this.debugMode) {
            console.log(`[EventBus] Unsubscribed from: ${event}`);
        }
    },

    /**
     * Unsubscribe all listeners for an event
     * @param {string} event - Event name
     */
    unsubscribeAll(event) {
        if (this.events[event]) {
            delete this.events[event];
            
            if (this.debugMode) {
                console.log(`[EventBus] Unsubscribed all from: ${event}`);
            }
        }
    },

    /**
     * Get all subscribers for an event
     * @param {string} event - Event name
     * @returns {array} - Array of callbacks
     */
    getSubscribers(event) {
        return this.events[event] || [];
    },

    /**
     * Get all registered events
     * @returns {array} - Array of event names
     */
    getAllEvents() {
        return Object.keys(this.events);
    },

    /**
     * Add event to history (for debug panel)
     * @param {string} event - Event name
     * @param {*} data - Event data
     */
    addToHistory(event, data) {
        const historyEntry = {
            event: event,
            data: data,
            timestamp: new Date().toISOString(),
            time: new Date().toLocaleTimeString()
        };
        
        this.eventHistory.unshift(historyEntry);
        
        // Keep history size limited
        if (this.eventHistory.length > this.maxHistorySize) {
            this.eventHistory.pop();
        }
    },

    /**
     * Get event history
     * @returns {array} - Array of event history entries
     */
    getHistory() {
        return this.eventHistory;
    },

    /**
     * Clear event history
     */
    clearHistory() {
        this.eventHistory = [];
    },

    /**
     * Enable debug mode
     */
    enableDebug() {
        this.debugMode = true;
        console.log('[EventBus] Debug mode enabled');
    },

    /**
     * Disable debug mode
     */
    disableDebug() {
        this.debugMode = false;
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = EventBus;
}

/**
 * Standard KairoOS Events:
 * 
 * OS Events:
 * - os.boot.start
 * - os.boot.complete
 * - os.upgrade.start
 * - os.upgrade.complete
 * - os.downgrade
 * - os.shutdown
 * 
 * Theme Events:
 * - theme.changed
 * - theme.loading
 * 
 * App Events:
 * - app.opened
 * - app.closed
 * - app.focused
 * 
 * Window Events:
 * - window.created
 * - window.destroyed
 * - window.minimized
 * - window.maximized
 * - window.restored
 * - window.focused
 * - window.moved
 * - window.resized
 * 
 * Achievement Events:
 * - achievement.unlocked
 * - achievement.progress
 * 
 * System Events:
 * - debug.toggle
 * - onboarding.start
 * - onboarding.complete
 */
