/**
 * Settings.js - System Settings Application
 * 
 * Configure OS settings, themes, and preferences
 * 
 * Usage:
 *   Settings.launch();
 */

const Settings = {
    windowId: null,

    /**
     * Launch Settings
     */
    launch() {
        // Create window
        this.windowId = WindowManager.createWindow({
            title: 'Settings',
            icon: '⚙️',
            width: 700,
            height: 500,
            content: this.createContent(),
            onClose: () => {
                this.onClose();
            }
        });

        // Setup event listeners
        this.setupEventListeners();
    },

    /**
     * Create settings content
     * @returns {string} - HTML content
     */
    createContent() {
        const currentTheme = ThemeEngine.getCurrentTheme();
        const themes = ThemeEngine.getAllThemes();
        const osInfo = OSCore.getInfo();

        return `
            <div class="settings-container">
                <div class="settings-sidebar">
                    <div class="settings-nav-item active" data-section="appearance">
                        <span class="nav-icon">🎨</span>
                        <span class="nav-label">Appearance</span>
                    </div>
                    <div class="settings-nav-item" data-section="system">
                        <span class="nav-icon">💻</span>
                        <span class="nav-label">System</span>
                    </div>
                    <div class="settings-nav-item" data-section="storage">
                        <span class="nav-icon">💾</span>
                        <span class="nav-label">Storage</span>
                    </div>
                    <div class="settings-nav-item" data-section="about">
                        <span class="nav-icon">ℹ️</span>
                        <span class="nav-label">About</span>
                    </div>
                </div>
                <div class="settings-content">
                    <!-- Appearance Section -->
                    <div class="settings-section active" id="section-appearance">
                        <h2>Appearance</h2>
                        <div class="settings-group">
                            <h3>Theme</h3>
                            <p class="settings-description">Choose your preferred OS theme</p>
                            <div class="theme-grid" id="theme-grid">
                                ${Object.values(themes).map(theme => `
                                    <div class="theme-card ${theme.id === currentTheme.id ? 'active' : ''}" data-theme="${theme.id}">
                                        <div class="theme-preview" style="background: ${theme.previewColor || '#667eea'}"></div>
                                        <div class="theme-info">
                                            <div class="theme-name">${theme.name}</div>
                                            <div class="theme-version">${theme.version}</div>
                                        </div>
                                        ${theme.id === currentTheme.id ? '<div class="theme-active-badge">✓ Active</div>' : ''}
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>

                    <!-- System Section -->
                    <div class="settings-section" id="section-system">
                        <h2>System</h2>
                        <div class="settings-group">
                            <h3>System Information</h3>
                            <table class="settings-table">
                                <tr>
                                    <td>OS Name</td>
                                    <td>${osInfo.name}</td>
                                </tr>
                                <tr>
                                    <td>Version</td>
                                    <td>${osInfo.version}</td>
                                </tr>
                                <tr>
                                    <td>Current Theme</td>
                                    <td>${osInfo.theme} (${osInfo.themeVersion})</td>
                                </tr>
                                <tr>
                                    <td>Boot Count</td>
                                    <td>${osInfo.bootCount}</td>
                                </tr>
                            </table>
                        </div>
                        <div class="settings-group">
                            <h3>Actions</h3>
                            <button class="settings-btn" id="btn-restart">🔄 Restart OS</button>
                            <button class="settings-btn" id="btn-shutdown">⏻ Shutdown</button>
                        </div>
                    </div>

                    <!-- Storage Section -->
                    <div class="settings-section" id="section-storage">
                        <h2>Storage</h2>
                        <div class="settings-group">
                            <h3>Local Storage</h3>
                            <table class="settings-table">
                                <tr>
                                    <td>Used Space</td>
                                    <td>${osInfo.storage.used}</td>
                                </tr>
                                <tr>
                                    <td>Items Stored</td>
                                    <td>${osInfo.storage.itemCount}</td>
                                </tr>
                            </table>
                        </div>
                        <div class="settings-group">
                            <h3>Data Management</h3>
                            <button class="settings-btn settings-btn-danger" id="btn-clear-storage">🗑️ Clear All Data</button>
                            <p class="settings-warning">⚠️ This will reset KairoOS to factory settings</p>
                        </div>
                    </div>

                    <!-- About Section -->
                    <div class="settings-section" id="section-about">
                        <h2>About KairoOS</h2>
                        <div class="about-content">
                            <div class="about-logo">🖥️</div>
                            <h1>KairoOS</h1>
                            <p class="about-version">Version ${osInfo.version}</p>
                            <p class="about-description">
                                An interactive portfolio website designed to simulate a desktop operating system experience.
                                Built with vanilla JavaScript, HTML, and CSS.
                            </p>
                            <div class="about-features">
                                <h3>Features</h3>
                                <ul>
                                    <li>✨ Multiple OS themes (XP, 7, 10, macOS)</li>
                                    <li>📁 Virtual file system</li>
                                    <li>🏆 Achievement system</li>
                                    <li>🎮 Built-in games</li>
                                    <li>💻 Functional applications</li>
                                    <li>🐛 Debug mode</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.settings-nav-item').forEach(item => {
            item.addEventListener('click', () => {
                const section = item.dataset.section;
                this.switchSection(section);
            });
        });

        // Theme selection
        document.querySelectorAll('.theme-card').forEach(card => {
            card.addEventListener('click', () => {
                const themeId = card.dataset.theme;
                this.changeTheme(themeId);
            });
        });

        // System actions
        const restartBtn = document.getElementById('btn-restart');
        if (restartBtn) {
            restartBtn.addEventListener('click', () => {
                if (confirm('Restart KairoOS?')) {
                    OSCore.restart();
                }
            });
        }

        const shutdownBtn = document.getElementById('btn-shutdown');
        if (shutdownBtn) {
            shutdownBtn.addEventListener('click', () => {
                if (confirm('Shutdown KairoOS?')) {
                    OSCore.shutdown();
                }
            });
        }

        // Clear storage
        const clearBtn = document.getElementById('btn-clear-storage');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                if (confirm('Are you sure? This will delete all your data and reset KairoOS.')) {
                    if (confirm('This action cannot be undone. Continue?')) {
                        StateManager.clearAll();
                        alert('Data cleared. Reloading...');
                        location.reload();
                    }
                }
            });
        }
    },

    /**
     * Switch settings section
     * @param {string} sectionId - Section ID
     */
    switchSection(sectionId) {
        // Update navigation
        document.querySelectorAll('.settings-nav-item').forEach(item => {
            item.classList.toggle('active', item.dataset.section === sectionId);
        });

        // Update content
        document.querySelectorAll('.settings-section').forEach(section => {
            section.classList.toggle('active', section.id === `section-${sectionId}`);
        });
    },

    /**
     * Change theme
     * @param {string} themeId - Theme ID
     */
    changeTheme(themeId) {
        ThemeEngine.setTheme(themeId);

        // Update UI
        document.querySelectorAll('.theme-card').forEach(card => {
            const isActive = card.dataset.theme === themeId;
            card.classList.toggle('active', isActive);

            // Update badge
            const badge = card.querySelector('.theme-active-badge');
            if (badge) badge.remove();

            if (isActive) {
                const newBadge = document.createElement('div');
                newBadge.className = 'theme-active-badge';
                newBadge.textContent = '✓ Active';
                card.appendChild(newBadge);
            }
        });
    },

    /**
     * Handle window close
     */
    onClose() {
        this.windowId = null;
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Settings;
}
