/**
 * DebugManager.js - Debug Panel System
 * 
 * Provides debugging tools and system information
 * Shows real-time stats, event logs, and system state
 * 
 * Usage:
 *   DebugManager.init();
 *   DebugManager.toggle();
 */

const DebugManager = {
    isOpen: false,
    updateInterval: null,
    eventLog: [],
    maxLogEntries: 100,

    /**
     * Initialize debug manager
     */
    init() {
        console.log('[DebugManager] Initializing...');

        // Create debug panel UI
        this.createDebugPanel();

        // Setup event listeners
        this.setupEventListeners();

        // Setup keyboard shortcut (Ctrl+Shift+D)
        this.setupKeyboardShortcut();

        console.log('[DebugManager] Initialized');
    },

    /**
     * Create debug panel UI
     */
    createDebugPanel() {
        const panel = document.getElementById('debug-panel');
        if (!panel) return;

        panel.innerHTML = `
            <div class="debug-header">
                <h3>🐛 Debug Panel</h3>
                <button class="debug-close" id="debug-close-btn">×</button>
            </div>
            <div class="debug-tabs">
                <button class="debug-tab active" data-tab="overview">Overview</button>
                <button class="debug-tab" data-tab="events">Events</button>
                <button class="debug-tab" data-tab="storage">Storage</button>
                <button class="debug-tab" data-tab="filesystem">FileSystem</button>
                <button class="debug-tab" data-tab="console">Console</button>
            </div>
            <div class="debug-content">
                <div class="debug-tab-content active" id="debug-overview">
                    <div id="debug-overview-content"></div>
                </div>
                <div class="debug-tab-content" id="debug-events">
                    <div class="debug-controls">
                        <button id="debug-clear-events">Clear Events</button>
                        <label>
                            <input type="checkbox" id="debug-auto-scroll" checked>
                            Auto-scroll
                        </label>
                    </div>
                    <div id="debug-event-log" class="debug-log"></div>
                </div>
                <div class="debug-tab-content" id="debug-storage">
                    <div class="debug-controls">
                        <button id="debug-clear-storage">Clear All Storage</button>
                        <button id="debug-export-storage">Export Storage</button>
                    </div>
                    <div id="debug-storage-content"></div>
                </div>
                <div class="debug-tab-content" id="debug-filesystem">
                    <div id="debug-filesystem-content"></div>
                </div>
                <div class="debug-tab-content" id="debug-console">
                    <div id="debug-console-output" class="debug-log"></div>
                    <div class="debug-console-input">
                        <input type="text" id="debug-console-input" placeholder="Enter JavaScript command...">
                        <button id="debug-console-execute">Execute</button>
                    </div>
                </div>
            </div>
        `;

        // Setup tab switching
        const tabs = panel.querySelectorAll('.debug-tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                this.switchTab(tab.dataset.tab);
            });
        });

        // Setup close button
        document.getElementById('debug-close-btn').addEventListener('click', () => {
            this.close();
        });

        // Setup control buttons
        document.getElementById('debug-clear-events').addEventListener('click', () => {
            this.clearEventLog();
        });

        document.getElementById('debug-clear-storage').addEventListener('click', () => {
            this.clearStorage();
        });

        document.getElementById('debug-export-storage').addEventListener('click', () => {
            this.exportStorage();
        });

        // Setup console
        document.getElementById('debug-console-execute').addEventListener('click', () => {
            this.executeConsoleCommand();
        });

        document.getElementById('debug-console-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.executeConsoleCommand();
            }
        });
    },

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Log all events
        EventBus.subscribe('*', (data, eventName) => {
            this.logEvent(eventName, data);
        });

        // Listen for context menu debug action
        EventBus.subscribe('context.action', (data) => {
            if (data.action === 'debug') {
                this.toggle();
            }
        });
    },

    /**
     * Setup keyboard shortcut
     */
    setupKeyboardShortcut() {
        document.addEventListener('keydown', (e) => {
            // Ctrl+Shift+D or Cmd+Shift+D
            if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'D') {
                e.preventDefault();
                this.toggle();
            }
        });
    },

    /**
     * Toggle debug panel
     */
    toggle() {
        if (this.isOpen) {
            this.close();
        } else {
            this.open();
        }
    },

    /**
     * Open debug panel
     */
    open() {
        const panel = document.getElementById('debug-panel');
        panel.style.display = 'block';
        this.isOpen = true;

        // Start updating
        this.startUpdating();

        // Publish event
        EventBus.publish('debug.opened', {});

        console.log('[DebugManager] Debug panel opened');
    },

    /**
     * Close debug panel
     */
    close() {
        const panel = document.getElementById('debug-panel');
        panel.style.display = 'none';
        this.isOpen = false;

        // Stop updating
        this.stopUpdating();

        // Publish event
        EventBus.publish('debug.closed', {});

        console.log('[DebugManager] Debug panel closed');
    },

    /**
     * Switch tab
     * @param {string} tabName - Tab name
     */
    switchTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.debug-tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tab === tabName);
        });

        // Update tab content
        document.querySelectorAll('.debug-tab-content').forEach(content => {
            content.classList.toggle('active', content.id === `debug-${tabName}`);
        });

        // Update content for the selected tab
        this.updateTabContent(tabName);
    },

    /**
     * Start updating debug info
     */
    startUpdating() {
        this.updateTabContent('overview');
        this.updateInterval = setInterval(() => {
            const activeTab = document.querySelector('.debug-tab.active');
            if (activeTab) {
                this.updateTabContent(activeTab.dataset.tab);
            }
        }, 1000);
    },

    /**
     * Stop updating
     */
    stopUpdating() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
            this.updateInterval = null;
        }
    },

    /**
     * Update tab content
     * @param {string} tabName - Tab name
     */
    updateTabContent(tabName) {
        switch (tabName) {
            case 'overview':
                this.updateOverview();
                break;
            case 'storage':
                this.updateStorage();
                break;
            case 'filesystem':
                this.updateFileSystem();
                break;
        }
    },

    /**
     * Update overview tab
     */
    updateOverview() {
        const content = document.getElementById('debug-overview-content');
        if (!content) return;

        const osInfo = OSCore.getInfo();
        const achievementStats = AchievementManager ? AchievementManager.getStats() : null;
        const windowCount = WindowManager ? WindowManager.getWindowCount() : 0;

        let html = '<div class="debug-section">';
        html += '<h4>System Information</h4>';
        html += '<table class="debug-table">';
        html += `<tr><td>OS Name</td><td>${osInfo.name}</td></tr>`;
        html += `<tr><td>Version</td><td>${osInfo.version}</td></tr>`;
        html += `<tr><td>Theme</td><td>${osInfo.theme} (${osInfo.themeVersion})</td></tr>`;
        html += `<tr><td>Boot Count</td><td>${osInfo.bootCount}</td></tr>`;
        html += `<tr><td>Uptime</td><td>${this.formatUptime(osInfo.uptime)}</td></tr>`;
        html += `<tr><td>Windows Open</td><td>${windowCount}</td></tr>`;
        html += '</table>';
        html += '</div>';

        if (achievementStats) {
            html += '<div class="debug-section">';
            html += '<h4>Achievements</h4>';
            html += '<table class="debug-table">';
            html += `<tr><td>Unlocked</td><td>${achievementStats.unlocked}/${achievementStats.total} (${achievementStats.percentage}%)</td></tr>`;
            html += '</table>';
            html += '</div>';
        }

        html += '<div class="debug-section">';
        html += '<h4>Storage</h4>';
        html += '<table class="debug-table">';
        html += `<tr><td>Used</td><td>${osInfo.storage.used}</td></tr>`;
        html += `<tr><td>Items</td><td>${osInfo.storage.itemCount}</td></tr>`;
        html += '</table>';
        html += '</div>';

        html += '<div class="debug-section">';
        html += '<h4>Performance</h4>';
        html += '<table class="debug-table">';
        html += `<tr><td>Memory</td><td>${this.getMemoryUsage()}</td></tr>`;
        html += `<tr><td>User Agent</td><td>${navigator.userAgent}</td></tr>`;
        html += '</table>';
        html += '</div>';

        content.innerHTML = html;
    },

    /**
     * Update storage tab
     */
    updateStorage() {
        const content = document.getElementById('debug-storage-content');
        if (!content) return;

        const storage = StateManager.getAll();

        let html = '<table class="debug-table">';
        html += '<thead><tr><th>Key</th><th>Value</th><th>Size</th></tr></thead>';
        html += '<tbody>';

        for (let key in storage) {
            const value = JSON.stringify(storage[key]);
            const size = new Blob([value]).size;
            html += `<tr>`;
            html += `<td><code>${key}</code></td>`;
            html += `<td><pre>${this.truncate(value, 100)}</pre></td>`;
            html += `<td>${size} bytes</td>`;
            html += `</tr>`;
        }

        html += '</tbody></table>';
        content.innerHTML = html;
    },

    /**
     * Update filesystem tab
     */
    updateFileSystem() {
        const content = document.getElementById('debug-filesystem-content');
        if (!content) return;

        const fs = FileSystem.getStructure();
        content.innerHTML = `<pre>${JSON.stringify(fs, null, 2)}</pre>`;
    },

    /**
     * Log event
     * @param {string} eventName - Event name
     * @param {object} data - Event data
     */
    logEvent(eventName, data) {
        const timestamp = new Date().toLocaleTimeString();
        this.eventLog.push({
            timestamp,
            eventName,
            data
        });

        // Limit log size
        if (this.eventLog.length > this.maxLogEntries) {
            this.eventLog.shift();
        }

        // Update UI if events tab is active
        if (this.isOpen) {
            this.updateEventLog();
        }
    },

    /**
     * Update event log display
     */
    updateEventLog() {
        const logContainer = document.getElementById('debug-event-log');
        if (!logContainer) return;

        const autoScroll = document.getElementById('debug-auto-scroll').checked;

        let html = '';
        this.eventLog.slice().reverse().forEach(entry => {
            html += `
                <div class="debug-log-entry">
                    <span class="debug-log-time">${entry.timestamp}</span>
                    <span class="debug-log-event">${entry.eventName}</span>
                    <span class="debug-log-data">${JSON.stringify(entry.data)}</span>
                </div>
            `;
        });

        logContainer.innerHTML = html;

        if (autoScroll) {
            logContainer.scrollTop = 0;
        }
    },

    /**
     * Clear event log
     */
    clearEventLog() {
        this.eventLog = [];
        this.updateEventLog();
    },

    /**
     * Clear all storage
     */
    clearStorage() {
        if (confirm('Are you sure you want to clear all storage? This will reset KairoOS.')) {
            StateManager.clearAll();
            alert('Storage cleared. Reloading...');
            location.reload();
        }
    },

    /**
     * Export storage to JSON
     */
    exportStorage() {
        const storage = StateManager.getAll();
        const json = JSON.stringify(storage, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = `kairos-storage-${Date.now()}.json`;
        a.click();

        URL.revokeObjectURL(url);
    },

    /**
     * Execute console command
     */
    executeConsoleCommand() {
        const input = document.getElementById('debug-console-input');
        const output = document.getElementById('debug-console-output');
        const command = input.value.trim();

        if (!command) return;

        // Add command to output
        const commandDiv = document.createElement('div');
        commandDiv.className = 'debug-log-entry command';
        commandDiv.innerHTML = `<span class="prompt">&gt;</span> ${command}`;
        output.appendChild(commandDiv);

        // Execute command
        try {
            const result = eval(command);
            const resultDiv = document.createElement('div');
            resultDiv.className = 'debug-log-entry result';
            resultDiv.textContent = JSON.stringify(result, null, 2);
            output.appendChild(resultDiv);
        } catch (error) {
            const errorDiv = document.createElement('div');
            errorDiv.className = 'debug-log-entry error';
            errorDiv.textContent = `Error: ${error.message}`;
            output.appendChild(errorDiv);
        }

        // Clear input
        input.value = '';

        // Scroll to bottom
        output.scrollTop = output.scrollHeight;
    },

    /**
     * Format uptime
     * @param {number} ms - Milliseconds
     * @returns {string} - Formatted uptime
     */
    formatUptime(ms) {
        const seconds = Math.floor(ms / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);

        if (hours > 0) {
            return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
        } else if (minutes > 0) {
            return `${minutes}m ${seconds % 60}s`;
        } else {
            return `${seconds}s`;
        }
    },

    /**
     * Get memory usage
     * @returns {string} - Memory usage
     */
    getMemoryUsage() {
        if (performance.memory) {
            const used = Math.round(performance.memory.usedJSHeapSize / 1048576);
            const total = Math.round(performance.memory.totalJSHeapSize / 1048576);
            return `${used} MB / ${total} MB`;
        }
        return 'N/A';
    },

    /**
     * Truncate string
     * @param {string} str - String to truncate
     * @param {number} length - Max length
     * @returns {string} - Truncated string
     */
    truncate(str, length) {
        if (str.length > length) {
            return str.substring(0, length) + '...';
        }
        return str;
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DebugManager;
}
