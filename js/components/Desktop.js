/**
 * Desktop.js - Desktop Environment Component
 * Manages desktop icons, wallpaper, and context menu
 */

const Desktop = {
    init() {
        console.log('[Desktop] Initialized');

        // Load desktop icons
        this.loadDesktopIcons();

        // Set up context menu
        this.setupContextMenu();
    },

    loadDesktopIcons() {
        const iconsContainer = document.getElementById('desktop-icons');
        if (!iconsContainer) return;

        // Desktop folders and shortcuts
        const desktopItems = [
            {
                id: 'my-projects',
                name: 'My Projects',
                icon: '📁',
                type: 'folder',
                action: () => this.openProjectsFolder()
            },
            {
                id: 'my-portfolio',
                name: 'My Portfolio',
                icon: '💼',
                type: 'folder',
                action: () => this.openPortfolioFolder()
            },
            {
                id: 'games',
                name: 'Games',
                icon: '🎮',
                type: 'folder',
                action: () => this.openGamesFolder()
            },
            {
                id: 'resume',
                name: 'My Resume',
                icon: '📄',
                type: 'app'
            },
            {
                id: 'contact',
                name: 'Contact Me',
                icon: '📧',
                type: 'app'
            },
            {
                id: 'chatbot',
                name: 'AI Assistant',
                icon: '🤖',
                type: 'app'
            },
            {
                id: 'notepad',
                name: 'Notepad',
                icon: '📝',
                type: 'app'
            },
            {
                id: 'calculator',
                name: 'Calculator',
                icon: '🧮',
                type: 'app'
            },
            {
                id: 'settings',
                name: 'Settings',
                icon: '⚙️',
                type: 'app'
            }
        ];

        iconsContainer.innerHTML = '';

        desktopItems.forEach(item => {
            const iconElement = document.createElement('div');
            iconElement.className = 'desktop-icon';
            iconElement.innerHTML = `
                <div class="desktop-icon-image">${item.icon}</div>
                <div class="desktop-icon-label">${item.name}</div>
            `;

            // Double-click to open
            iconElement.addEventListener('dblclick', () => {
                if (item.type === 'folder' && item.action) {
                    // Execute custom folder action
                    item.action();
                } else if (item.type === 'app') {
                    // Launch app via AppRegistry
                    if (typeof AppRegistry !== 'undefined') {
                        AppRegistry.launch(item.id);
                    }
                }
            });

            iconsContainer.appendChild(iconElement);
        });

        console.log('[Desktop] Desktop icons loaded');
    },

    /**
     * Open My Projects folder
     * Opens File Explorer showing projects from projects.json
     */
    openProjectsFolder() {
        console.log('[Desktop] Opening My Projects folder');

        // Launch File Explorer with My Projects path
        if (typeof AppRegistry !== 'undefined') {
            AppRegistry.launch('explorer', { path: '/My Projects' });
        }
    },

    /**
     * Open My Portfolio folder
     * Opens File Explorer showing portfolio files
     */
    openPortfolioFolder() {
        console.log('[Desktop] Opening My Portfolio folder');

        // Launch File Explorer with My Portfolio path
        if (typeof AppRegistry !== 'undefined') {
            AppRegistry.launch('explorer', { path: '/My Portfolio' });
        }
    },

    /**
     * Open Games folder
     * Opens File Explorer showing all available games
     */
    openGamesFolder() {
        console.log('[Desktop] Opening Games folder');

        // Launch File Explorer with Games path
        if (typeof AppRegistry !== 'undefined') {
            AppRegistry.launch('explorer', { path: '/Games' });
        }
    },

    setupContextMenu() {
        const desktop = document.getElementById('desktop');
        const contextMenu = document.getElementById('context-menu');

        if (!desktop || !contextMenu) return;

        // Right-click on desktop
        desktop.addEventListener('contextmenu', (e) => {
            e.preventDefault();

            contextMenu.style.display = 'block';
            contextMenu.style.left = e.clientX + 'px';
            contextMenu.style.top = e.clientY + 'px';
        });

        // Close context menu on click
        document.addEventListener('click', () => {
            contextMenu.style.display = 'none';
        });

        // Context menu actions
        contextMenu.querySelectorAll('li').forEach(item => {
            item.addEventListener('click', () => {
                const action = item.getAttribute('data-action');

                // Close menu
                contextMenu.style.display = 'none';

                if (action === 'refresh') {
                    location.reload();
                } else if (action === 'personalize') {
                    if (typeof AppRegistry !== 'undefined') {
                        AppRegistry.launch('settings');
                    }
                } else if (action === 'debug') {
                    if (typeof DebugManager !== 'undefined') {
                        DebugManager.toggle();
                    }
                }
            });
        });
    }
};

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Desktop;
}
