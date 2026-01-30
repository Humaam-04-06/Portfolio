/**
 * ThemeEngine.js - Dynamic Theme Switching System
 * 
 * Handles loading and switching between OS themes
 * Emits events via EventBus for theme changes
 * 
 * Usage:
 *   ThemeEngine.loadTheme('xp');
 *   ThemeEngine.getCurrentTheme();
 */

const ThemeEngine = {
    // Current active theme
    currentTheme: 'xp',

    // Available themes
    themes: {
        xp: {
            id: 'xp',
            name: 'Windows XP',
            version: '1.0',
            file: 'css/themes/xp.css',
            wallpaper: 'assets/images/xp-wallpaper.png',
            colors: {
                primary: '#0054E3',
                secondary: '#ECE9D8',
                taskbar: '#245EDC'
            }
        },
        win7: {
            id: 'win7',
            name: 'Windows 7',
            version: '2.0',
            file: 'css/themes/win7.css',
            wallpaper: 'assets/images/win7-wallpaper.png',
            colors: {
                primary: '#0078D4',
                secondary: 'rgba(255, 255, 255, 0.8)',
                taskbar: 'rgba(32, 32, 32, 0.7)'
            }
        },
        win10: {
            id: 'win10',
            name: 'Windows 10',
            version: '3.0',
            file: 'css/themes/win10.css',
            wallpaper: 'assets/images/win10-wallpaper.png',
            colors: {
                primary: '#0078D4',
                secondary: '#FFFFFF',
                taskbar: '#1F1F1F'
            }
        },
        win11: {
            id: 'win11',
            name: 'Windows 11',
            version: '4.0',
            file: 'css/themes/win11.css',
            wallpaper: 'assets/images/win11-wallpaper.png',
            colors: {
                primary: '#0067C0',
                secondary: 'rgba(255, 255, 255, 0.9)',
                taskbar: 'rgba(32, 32, 32, 0.85)'
            }
        }
    },

    /**
     * Initialize theme engine
     * Loads theme from state or defaults to XP
     */
    init() {
        // Load saved theme or default to XP
        const savedTheme = StateManager.load('os-version', 'xp');
        this.loadTheme(savedTheme);

        console.log('[ThemeEngine] Initialized with theme:', savedTheme);
    },

    /**
     * Load a theme
     * @param {string} themeId - Theme ID (xp, win7, win10, win11)
     * @param {boolean} withAnimation - Show transition animation
     */
    loadTheme(themeId, withAnimation = false) {
        if (!this.themes[themeId]) {
            console.error(`[ThemeEngine] Theme not found: ${themeId}`);
            return false;
        }

        const theme = this.themes[themeId];

        // Publish theme loading event
        EventBus.publish('theme.loading', { theme: themeId });

        // Update theme stylesheet
        const themeLink = document.getElementById('theme-stylesheet');
        if (themeLink) {
            themeLink.href = theme.file;
        }

        // Update favicon to match theme
        const favicon = document.getElementById('favicon');
        if (favicon) {
            favicon.href = `assets/images/favicon-${themeId}.svg`;
        }

        // Let CSS handle wallpapers - don't override with inline styles
        // this.updateWallpaper(theme.wallpaper);

        // Update current theme
        this.currentTheme = themeId;

        // Save to state
        StateManager.save('os-version', themeId);

        // Apply theme-specific classes to body
        document.body.className = `theme-${themeId}`;

        // Show transition animation if requested
        if (withAnimation) {
            this.showTransitionAnimation(theme);
        }

        // Play sound effect for theme change
        if (typeof SoundManager !== 'undefined' && withAnimation) {
            SoundManager.play('success');
        }

        // Publish theme changed event
        EventBus.publish('theme.changed', {
            theme: themeId,
            themeName: theme.name,
            version: theme.version
        });

        console.log(`[ThemeEngine] Loaded theme: ${theme.name}`);
        return true;
    },

    /**
     * Update desktop wallpaper
     * @param {string} wallpaperUrl - Wallpaper image URL
     */
    updateWallpaper(wallpaperUrl) {
        const desktop = document.getElementById('desktop');
        if (desktop) {
            // Use gradient as fallback
            const fallbackGradient = this.getFallbackGradient();
            desktop.style.backgroundImage = `url('${wallpaperUrl}'), ${fallbackGradient}`;
            desktop.style.backgroundSize = 'cover';
            desktop.style.backgroundPosition = 'center';
            desktop.style.backgroundRepeat = 'no-repeat';
        }
    },

    /**
     * Get fallback gradient based on current theme
     * @returns {string} - CSS gradient
     */
    getFallbackGradient() {
        const theme = this.themes[this.currentTheme];
        const primary = theme.colors.primary;
        const secondary = theme.colors.secondary;

        return `linear-gradient(135deg, ${primary} 0%, ${secondary} 100%)`;
    },

    /**
     * Show theme transition animation
     * @param {object} theme - Theme object
     */
    showTransitionAnimation(theme) {
        // Create overlay
        const overlay = document.createElement('div');
        overlay.className = 'theme-transition-overlay';
        overlay.innerHTML = `
            <div class="transition-content">
                <h2>Upgrading to ${theme.name}</h2>
                <div class="transition-spinner"></div>
                <p>Please wait...</p>
            </div>
        `;
        document.body.appendChild(overlay);

        // Remove after animation
        setTimeout(() => {
            overlay.classList.add('fade-out');
            setTimeout(() => {
                overlay.remove();
            }, 500);
        }, 2000);
    },

    /**
     * Get current theme
     * @returns {object} - Current theme object
     */
    getCurrentTheme() {
        return this.themes[this.currentTheme];
    },

    /**
     * Get current theme ID
     * @returns {string} - Current theme ID
     */
    getCurrentThemeId() {
        return this.currentTheme;
    },

    /**
     * Get theme by ID
     * @param {string} themeId - Theme ID
     * @returns {object|null} - Theme object or null
     */
    getTheme(themeId) {
        return this.themes[themeId] || null;
    },

    /**
     * Get all available themes
     * @returns {array} - Array of theme objects
     */
    getAllThemes() {
        return Object.values(this.themes);
    },

    /**
     * Get next theme in sequence (for upgrades)
     * @returns {string|null} - Next theme ID or null if at latest
     */
    getNextTheme() {
        const sequence = ['xp', 'win7', 'win10', 'win11'];
        const currentIndex = sequence.indexOf(this.currentTheme);

        if (currentIndex < sequence.length - 1) {
            return sequence[currentIndex + 1];
        }

        return null; // Already at latest version
    },

    /**
     * Get previous theme in sequence (for downgrades)
     * @returns {string|null} - Previous theme ID or null if at oldest
     */
    getPreviousTheme() {
        const sequence = ['xp', 'win7', 'win10', 'win11'];
        const currentIndex = sequence.indexOf(this.currentTheme);

        if (currentIndex > 0) {
            return sequence[currentIndex - 1];
        }

        return null; // Already at oldest version
    },

    /**
     * Check if upgrade is available
     * @returns {boolean} - True if upgrade available
     */
    canUpgrade() {
        return this.getNextTheme() !== null;
    },

    /**
     * Set theme (alias for loadTheme with animation)
     * @param {string} themeId - Theme ID
     */
    setTheme(themeId) {
        return this.loadTheme(themeId, true);
    },

    /**
     * Check if downgrade is available
     * @returns {boolean} - True if downgrade available
     */
    canDowngrade() {
        return this.getPreviousTheme() !== null;
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ThemeEngine;
}
