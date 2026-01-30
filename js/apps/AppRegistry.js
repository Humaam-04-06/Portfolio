/**
 * AppRegistry.js - Application Registry
 * 
 * Central registry for all applications
 * Manages app metadata, launching, and lifecycle
 * 
 * Usage:
 *   AppRegistry.init();
 *   AppRegistry.register(appDefinition);
 *   AppRegistry.launch('notepad');
 */

const AppRegistry = {
    apps: {},
    categories: {
        productivity: 'Productivity',
        utilities: 'Utilities',
        games: 'Games',
        system: 'System'
    },

    /**
     * Initialize app registry
     */
    init() {
        console.log('[AppRegistry] Initializing...');

        // Register all built-in apps
        this.registerBuiltInApps();

        // Subscribe to app launch events
        EventBus.subscribe('app.launch', (data) => {
            this.launch(data.appId, data.params);
        });

        // Populate start menu
        this.populateStartMenu();

        console.log(`[AppRegistry] Initialized with ${Object.keys(this.apps).length} apps`);
    },

    /**
     * Register built-in applications
     */
    registerBuiltInApps() {
        // Productivity Apps
        if (typeof Notepad !== 'undefined') {
            this.register({
                id: 'notepad',
                name: 'Notepad',
                icon: '📝',
                category: 'productivity',
                description: 'Simple text editor',
                instance: Notepad
            });
        }

        if (typeof Calculator !== 'undefined') {
            this.register({
                id: 'calculator',
                name: 'Calculator',
                icon: '🔢',
                category: 'utilities',
                description: 'Basic calculator',
                instance: Calculator
            });
        }

        if (typeof Paint !== 'undefined') {
            this.register({
                id: 'paint',
                name: 'Paint',
                icon: '🎨',
                category: 'productivity',
                description: 'Drawing application',
                instance: Paint
            });
        }

        // System Apps
        if (typeof FileExplorer !== 'undefined') {
            this.register({
                id: 'explorer',
                name: 'File Explorer',
                icon: '📁',
                category: 'system',
                description: 'Browse files and folders',
                instance: FileExplorer
            });
        }

        if (typeof Terminal !== 'undefined') {
            this.register({
                id: 'terminal',
                name: 'Terminal',
                icon: '💻',
                category: 'system',
                description: 'Command line interface',
                instance: Terminal
            });
        }

        if (typeof Settings !== 'undefined') {
            this.register({
                id: 'settings',
                name: 'Settings',
                icon: '⚙️',
                category: 'system',
                description: 'System settings',
                instance: Settings
            });
        }

        if (typeof Browser !== 'undefined') {
            this.register({
                id: 'browser',
                name: 'Browser',
                icon: '🌐',
                category: 'utilities',
                description: 'Web browser',
                instance: Browser
            });
        }

        if (typeof ResumeViewer !== 'undefined') {
            this.register({
                id: 'resume',
                name: 'My Resume',
                icon: '📄',
                category: 'productivity',
                description: 'View my resume and portfolio',
                instance: ResumeViewer
            });
        }

        if (typeof ContactApp !== 'undefined') {
            this.register({
                id: 'contact',
                name: 'Contact Me',
                icon: '📧',
                category: 'productivity',
                description: 'Get in touch',
                instance: ContactApp
            });
        }

        if (typeof ChatBotApp !== 'undefined') {
            this.register({
                id: 'chatbot',
                name: 'AI Assistant',
                icon: '🤖',
                category: 'utilities',
                description: 'Ask me anything',
                instance: ChatBotApp
            });
        }

        // Games
        if (typeof TicTacToe !== 'undefined') {
            this.register({
                id: 'tictactoe',
                name: 'Tic-Tac-Toe',
                icon: '⭕',
                category: 'games',
                description: 'Classic Tic-Tac-Toe game',
                instance: TicTacToe
            });
        }

        if (typeof Snake !== 'undefined') {
            this.register({
                id: 'snake',
                name: 'Snake',
                icon: '🐍',
                category: 'games',
                description: 'Classic Snake game',
                instance: Snake
            });
        }

        if (typeof MemoryGame !== 'undefined') {
            this.register({
                id: 'memory',
                name: 'Memory Game',
                icon: '🧠',
                category: 'games',
                description: 'Memory matching game',
                instance: MemoryGame
            });
        }

        if (typeof Minesweeper !== 'undefined') {
            const instance = (typeof MinesweeperApp !== 'undefined') ? MinesweeperApp : new Minesweeper();
            this.register({
                id: 'minesweeper',
                name: 'Minesweeper',
                icon: '💣',
                category: 'games',
                description: 'Classic mine-sweeping puzzle game',
                instance: instance
            });
        }
    },

    /**
     * Register an application
     * @param {object} appDef - App definition
     */
    register(appDef) {
        if (!appDef.id || !appDef.name || !appDef.instance) {
            console.error('[AppRegistry] Invalid app definition:', appDef);
            if (!appDef.instance) console.error('[AppRegistry] Missing instance for:', appDef.name || appDef.id);
            return;
        }

        this.apps[appDef.id] = {
            id: appDef.id,
            name: appDef.name,
            icon: appDef.icon || '📦',
            category: appDef.category || 'utilities',
            description: appDef.description || '',
            instance: appDef.instance,
            multiInstance: appDef.multiInstance || false
        };

        console.log(`[AppRegistry] Registered app: ${appDef.name}`);
    },

    /**
     * Launch an application
     * @param {string} appId - Application ID
     * @param {object} params - Launch parameters
     */
    launch(appId, params = {}) {
        const app = this.apps[appId];

        if (!app) {
            console.error(`[AppRegistry] App not found: ${appId}`);
            return;
        }

        console.log(`[AppRegistry] Launching ${app.name}...`);

        // Track opened apps for achievements
        const openedApps = StateManager.load('opened-apps', []);
        if (!openedApps.includes(appId)) {
            openedApps.push(appId);
            StateManager.save('opened-apps', openedApps);
        }

        // Publish app opened event
        EventBus.publish('app.opened', {
            appId: appId,
            appName: app.name
        });

        // Launch the app
        if (app.instance && typeof app.instance.launch === 'function') {
            app.instance.launch(params);
        } else {
            console.error(`[AppRegistry] App ${appId} has no launch method`);
        }
    },

    /**
     * Get app by ID
     * @param {string} appId - Application ID
     * @returns {object} - App definition
     */
    getApp(appId) {
        return this.apps[appId];
    },

    /**
     * Get all apps
     * @returns {object} - All apps
     */
    getAllApps() {
        return this.apps;
    },

    /**
     * Get apps by category
     * @param {string} category - Category name
     * @returns {array} - Apps in category
     */
    getAppsByCategory(category) {
        return Object.values(this.apps).filter(app => app.category === category);
    },

    /**
     * Populate start menu with apps
     */
    populateStartMenu() {
        const startMenuApps = document.getElementById('start-menu-apps');
        if (!startMenuApps) return;

        let html = '';

        // Group apps by category
        for (let categoryId in this.categories) {
            const categoryApps = this.getAppsByCategory(categoryId);

            if (categoryApps.length > 0) {
                html += `<div class="app-category">`;
                html += `<div class="category-title">${this.categories[categoryId]}</div>`;

                categoryApps.forEach(app => {
                    html += `
                        <div class="app-item" data-app-id="${app.id}">
                            <span class="app-icon">${app.icon}</span>
                            <span class="app-name">${app.name}</span>
                        </div>
                    `;
                });

                html += `</div>`;
            }
        }

        startMenuApps.innerHTML = html;

        // Add click handlers
        startMenuApps.querySelectorAll('.app-item').forEach(item => {
            item.addEventListener('click', () => {
                const appId = item.dataset.appId;
                this.launch(appId);

                // Close start menu
                EventBus.publish('startmenu.close', {});
            });
        });
    },

    /**
     * Create desktop shortcut for app
     * @param {string} appId - Application ID
     */
    createDesktopShortcut(appId) {
        const app = this.getApp(appId);
        if (!app) return;

        EventBus.publish('desktop.createIcon', {
            id: `app-${appId}`,
            label: app.name,
            icon: app.icon,
            action: () => this.launch(appId)
        });
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AppRegistry;
}
