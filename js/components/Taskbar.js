/**
 * Taskbar.js - Taskbar and Start Menu Component
 * 
 * Manages taskbar, start menu, running apps, and system tray
 */

const Taskbar = {
    // Start menu state
    isStartMenuOpen: false,

    // Clock interval
    clockInterval: null,

    /**
     * Initialize taskbar
     */
    init() {
        console.log('[Taskbar] Initialized');

        // Set up start button
        this.setupStartButton();

        // Set up clock
        this.setupClock();

        // Set up system tray
        this.setupSystemTray();

        // Subscribe to window events
        this.subscribeToEvents();

        // Load apps into start menu
        this.loadStartMenu();
    },

    /**
     * Set up start button
     */
    setupStartButton() {
        const startButton = document.getElementById('start-button');
        const startMenu = document.getElementById('start-menu');

        if (!startButton || !startMenu) return;

        startButton.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleStartMenu();
        });

        // Close start menu when clicking outside
        document.addEventListener('click', (e) => {
            if (this.isStartMenuOpen && !startMenu.contains(e.target)) {
                this.closeStartMenu();
            }
        });
    },

    /**
     * Toggle start menu
     */
    toggleStartMenu() {
        if (this.isStartMenuOpen) {
            this.closeStartMenu();
        } else {
            this.openStartMenu();
        }
    },

    /**
     * Open start menu
     */
    openStartMenu() {
        const startMenu = document.getElementById('start-menu');
        const startButton = document.getElementById('start-button');

        if (!startMenu) return;

        startMenu.style.display = 'block';
        startButton.classList.add('active');
        this.isStartMenuOpen = true;

        EventBus.publish('startmenu.opened', {});
    },

    /**
     * Close start menu
     */
    closeStartMenu() {
        const startMenu = document.getElementById('start-menu');
        const startButton = document.getElementById('start-button');

        if (!startMenu) return;

        startMenu.style.display = 'none';
        startButton.classList.remove('active');
        this.isStartMenuOpen = false;

        EventBus.publish('startmenu.closed', {});
    },

    /**
     * Set up clock
     */
    setupClock() {
        this.updateClock();

        // Update every second
        this.clockInterval = setInterval(() => {
            this.updateClock();
        }, 1000);
    },

    /**
     * Update clock display
     */
    updateClock() {
        const clockElement = document.getElementById('taskbar-clock');
        if (!clockElement) return;

        const now = new Date();
        const hours = now.getHours();
        const minutes = now.getMinutes().toString().padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const displayHours = hours % 12 || 12;

        clockElement.textContent = `${displayHours}:${minutes} ${ampm}`;
    },

    /**
     * Set up system tray
     */
    setupSystemTray() {
        // OS version indicator
        const osIndicator = document.getElementById('os-version-indicator');
        if (osIndicator) {
            osIndicator.addEventListener('click', () => {
                // Open settings or show OS info
                EventBus.publish('app.open', {
                    appId: 'settings',
                    title: 'Settings',
                    content: '<div>Settings app will load here</div>'
                });
            });
        }

        // Achievement indicator
        const achievementIndicator = document.getElementById('achievement-indicator');
        if (achievementIndicator) {
            achievementIndicator.addEventListener('click', () => {
                // Show achievements
                alert('Achievements feature coming soon!');
            });
        }

        // Shutdown button
        const shutdownBtn = document.getElementById('btn-shutdown');
        if (shutdownBtn) {
            shutdownBtn.addEventListener('click', () => {
                if (confirm('Are you sure you want to shutdown KairoOS?')) {
                    OSCore.shutdown();
                }
            });
        }
    },

    /**
     * Subscribe to window events
     */
    subscribeToEvents() {
        // Window created - add to taskbar
        EventBus.subscribe('window.created', (data) => {
            this.addWindowToTaskbar(data);
        });

        // Window destroyed - remove from taskbar
        EventBus.subscribe('window.destroyed', (data) => {
            this.removeWindowFromTaskbar(data.windowId);
        });

        // Window focused - update taskbar
        EventBus.subscribe('window.focused', (data) => {
            this.updateTaskbarFocus(data.windowId);
        });

        // Window minimized - update taskbar
        EventBus.subscribe('window.minimized', (data) => {
            this.updateTaskbarMinimized(data.windowId, true);
        });

        // Window restored - update taskbar
        EventBus.subscribe('window.restored', (data) => {
            this.updateTaskbarMinimized(data.windowId, false);
        });
    },

    /**
     * Add window to taskbar
     * @param {object} data - Window data
     */
    addWindowToTaskbar(data) {
        const taskbarApps = document.getElementById('taskbar-apps');
        if (!taskbarApps) return;

        const button = document.createElement('button');
        button.className = 'taskbar-app-button active';
        button.id = `taskbar-${data.windowId}`;
        button.innerHTML = `
            <span class="taskbar-app-icon">📄</span>
            <span class="taskbar-app-title">${data.title}</span>
        `;

        // Click to restore/focus window
        button.addEventListener('click', () => {
            const window = WindowManager.getWindow(data.windowId);
            if (window && window.isMinimized) {
                WindowManager.restoreWindow(data.windowId);
            } else {
                WindowManager.bringToFront(data.windowId);
            }
        });

        taskbarApps.appendChild(button);
    },

    /**
     * Remove window from taskbar
     * @param {string} windowId - Window ID
     */
    removeWindowFromTaskbar(windowId) {
        const button = document.getElementById(`taskbar-${windowId}`);
        if (button) {
            button.remove();
        }
    },

    /**
     * Update taskbar focus
     * @param {string} windowId - Window ID
     */
    updateTaskbarFocus(windowId) {
        // Remove active class from all buttons
        document.querySelectorAll('.taskbar-app-button').forEach(btn => {
            btn.classList.remove('active');
        });

        // Add active class to focused window
        const button = document.getElementById(`taskbar-${windowId}`);
        if (button) {
            button.classList.add('active');
        }
    },

    /**
     * Update taskbar minimized state
     * @param {string} windowId - Window ID
     * @param {boolean} isMinimized - Minimized state
     */
    updateTaskbarMinimized(windowId, isMinimized) {
        const button = document.getElementById(`taskbar-${windowId}`);
        if (button) {
            if (isMinimized) {
                button.classList.add('minimized');
                button.classList.remove('active');
            } else {
                button.classList.remove('minimized');
                button.classList.add('active');
            }
        }
    },

    /**
     * Load apps into start menu
     */
    loadStartMenu() {
        const startMenuApps = document.getElementById('start-menu-apps');
        if (!startMenuApps) return;

        // Temporary app list (will be replaced by AppRegistry)
        const apps = [
            { id: 'notepad', name: 'Notepad', icon: '📝', desc: 'Text editor' },
            { id: 'calculator', name: 'Calculator', icon: '🧮', desc: 'Calculator app' },
            { id: 'paint', name: 'Paint', icon: '🎨', desc: 'Drawing app' },
            { id: 'file-explorer', name: 'File Explorer', icon: '📁', desc: 'Browse files' },
            { id: 'settings', name: 'Settings', icon: '⚙️', desc: 'System settings' }
        ];

        startMenuApps.innerHTML = '';

        apps.forEach(app => {
            const appElement = document.createElement('div');
            appElement.className = 'start-menu-app';
            appElement.innerHTML = `
                <div class="start-menu-app-icon">${app.icon}</div>
                <div class="start-menu-app-info">
                    <div class="start-menu-app-name">${app.name}</div>
                    <div class="start-menu-app-desc">${app.desc}</div>
                </div>
            `;

            appElement.addEventListener('click', () => {
                EventBus.publish('app.open', {
                    appId: app.id,
                    title: app.name,
                    content: `<div style="padding: 20px;">${app.name} app will load here</div>`
                });
                this.closeStartMenu();
            });

            startMenuApps.appendChild(appElement);
        });
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Taskbar;
}
