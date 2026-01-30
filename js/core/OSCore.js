/**
 * OSCore.js - Main Operating System Engine
 * 
 * Handles boot sequence, initialization, and core OS functionality
 * Coordinates all system components
 * 
 * Usage:
 *   OSCore.boot();
 */

const OSCore = {
    // OS state
    isBooted: false,
    bootStartTime: null,

    // Version info
    version: '1.0.0',

    /**
     * Boot the operating system
     */
    async boot() {
        this.bootStartTime = Date.now();

        console.log(`[OSCore] Starting Windows v${this.version}...`);

        // Publish boot start event
        if (typeof EventBus !== 'undefined' && EventBus.publish) {
            EventBus.publish('os.boot.start', { version: this.version });
        }

        // Show boot screen
        this.showBootScreen();

        // Initialize core systems
        await this.initializeSystems();

        // Load theme
        this.initializeTheme();

        // Check first boot
        this.checkFirstBoot();

        // Hide boot screen and show desktop
        setTimeout(() => {
            this.completeBootSequence();
        }, 2500); // 2.5 second boot animation
    },

    /**
     * Show boot screen with animation
     */
    showBootScreen() {
        const bootScreen = document.getElementById('boot-screen');
        const progressFill = bootScreen.querySelector('.progress-fill');
        const bootStatus = bootScreen.querySelector('.boot-status');
        const versionText = bootScreen.querySelector('#boot-version-text');
        const osNameElement = bootScreen.querySelector('#boot-os-name');

        // Update version and name
        const currentTheme = StateManager.load('os-version', 'xp');

        // Safely get theme info
        let themeInfo = null;
        if (typeof ThemeEngine !== 'undefined' && ThemeEngine.getTheme) {
            themeInfo = ThemeEngine.getTheme(currentTheme);
        }

        if (themeInfo) {
            versionText.textContent = themeInfo.name;
            if (osNameElement) {
                osNameElement.textContent = themeInfo.name;
            }
            // Update initial boot status
            bootStatus.textContent = `Starting ${themeInfo.name}...`;
        } else {
            // Fallback to default names
            const themeNames = {
                'xp': 'Windows XP',
                'win7': 'Windows 7',
                'win10': 'Windows 10',
                'win11': 'Windows 11'
            };
            const themeName = themeNames[currentTheme] || 'Windows XP';
            versionText.textContent = themeName;
            if (osNameElement) {
                osNameElement.textContent = themeName;
            }
            bootStatus.textContent = `Starting ${themeName}...`;
        }

        // Animate progress bar
        let progress = 0;
        const progressInterval = setInterval(() => {
            progress += Math.random() * 15;
            if (progress > 100) progress = 100;

            progressFill.style.width = progress + '%';

            // Update status text
            if (progress < 30) {
                bootStatus.textContent = 'Loading system files...';
            } else if (progress < 60) {
                bootStatus.textContent = 'Initializing components...';
            } else if (progress < 90) {
                bootStatus.textContent = 'Starting desktop environment...';
            } else {
                bootStatus.textContent = 'Welcome!';
            }

            if (progress >= 100) {
                clearInterval(progressInterval);
            }
        }, 200);
    },

    /**
     * Initialize core systems
     */
    async initializeSystems() {
        console.log('[OSCore] Initializing core systems...');

        // Initialize Virtual File System
        await FileSystem.init();

        // Initialize Sound Manager (non-blocking to prevent boot hang)
        if (typeof SoundManager !== 'undefined') {
            try {
                SoundManager.init();
            } catch (err) {
                console.warn('[OSCore] SoundManager init failed:', err);
            }
        }

        // Initialize Achievement Manager
        if (typeof AchievementManager !== 'undefined') {
            AchievementManager.init();
        }

        // Initialize Debug Manager
        if (typeof DebugManager !== 'undefined') {
            DebugManager.init();
        }

        console.log('[OSCore] Core systems initialized');
    },

    /**
     * Initialize theme engine
     */
    initializeTheme() {
        ThemeEngine.init();

        // Subscribe to theme changes
        EventBus.subscribe('theme.changed', (data) => {
            console.log(`[OSCore] Theme changed to: ${data.themeName}`);

            // Update boot screen version if visible
            const versionText = document.getElementById('boot-version-text');
            if (versionText) {
                versionText.textContent = data.themeName;
            }
        });
    },

    /**
     * Check if this is first boot
     */
    checkFirstBoot() {
        const isFirstBoot = !StateManager.exists('first-boot');

        if (isFirstBoot) {
            console.log('[OSCore] First boot detected');
            StateManager.save('first-boot', false);
            StateManager.save('boot-count', 1);

            // Trigger onboarding after boot
            EventBus.subscribe('os.boot.complete', () => {
                setTimeout(() => {
                    if (typeof OnboardingManager !== 'undefined') {
                        OnboardingManager.start();
                    }
                }, 1000);
            });

            // Unlock first boot achievement
            EventBus.publish('achievement.check', {
                id: 'first-boot',
                name: 'First Boot',
                description: 'Opened Windows for the first time'
            });
        } else {
            // Increment boot count
            const bootCount = StateManager.load('boot-count', 0);
            StateManager.save('boot-count', bootCount + 1);
        }
    },

    /**
     * Complete boot sequence
     */
    completeBootSequence() {
        const bootTime = Date.now() - this.bootStartTime;
        console.log(`[OSCore] Boot completed in ${bootTime}ms`);

        // Play startup sound
        if (typeof SoundManager !== 'undefined') {
            SoundManager.play('startup');
        }

        // Hide boot screen
        const bootScreen = document.getElementById('boot-screen');
        bootScreen.style.opacity = '0';
        bootScreen.style.transition = 'opacity 0.5s';

        setTimeout(() => {
            bootScreen.style.display = 'none';

            // Show desktop
            const desktop = document.getElementById('desktop');
            desktop.style.display = 'block';
            desktop.style.opacity = '0';

            setTimeout(() => {
                desktop.style.transition = 'opacity 0.5s';
                desktop.style.opacity = '1';
            }, 50);

        }, 500);

        // Initialize desktop components
        this.initializeDesktop();

        // Mark as booted
        this.isBooted = true;

        // Publish boot complete event
        if (typeof EventBus !== 'undefined' && EventBus.publish) {
            EventBus.publish('os.boot.complete', {
                bootTime: bootTime,
                version: this.version
            });
        }
    },

    /**
     * Initialize desktop environment
     */
    initializeDesktop() {
        console.log('[OSCore] Initializing desktop environment...');

        // Initialize Desktop
        if (typeof Desktop !== 'undefined') {
            Desktop.init();
        }

        // Initialize Taskbar
        if (typeof Taskbar !== 'undefined') {
            Taskbar.init();
        }

        // Initialize Window Manager
        if (typeof WindowManager !== 'undefined') {
            WindowManager.init();
        }

        // Initialize App Registry
        if (typeof AppRegistry !== 'undefined') {
            AppRegistry.init();
        }
    },

    /**
     * Shutdown the OS
     */
    shutdown() {
        console.log('[OSCore] Shutting down...');

        EventBus.publish('os.shutdown', {});

        // Play shutdown sound
        if (typeof SoundManager !== 'undefined') {
            SoundManager.play('shutdown');
        }

        // Fade out desktop
        const desktop = document.getElementById('desktop');
        desktop.style.transition = 'opacity 0.5s';
        desktop.style.opacity = '0';

        setTimeout(() => {
            // Show shutdown screen
            const bootScreen = document.getElementById('boot-screen');
            bootScreen.style.display = 'flex';
            bootScreen.style.opacity = '0';

            const bootContainer = bootScreen.querySelector('.boot-container');
            const currentTheme = ThemeEngine.getCurrentTheme();
            bootContainer.innerHTML = `
                <div class="boot-logo">
                    <h1>${currentTheme.name}</h1>
                    <p>Shutting down...</p>
                </div>
            `;

            setTimeout(() => {
                bootScreen.style.transition = 'opacity 0.5s';
                bootScreen.style.opacity = '1';
            }, 50);

            // Reload page after 2 seconds
            setTimeout(() => {
                location.reload();
            }, 2000);

        }, 500);
    },

    /**
     * Restart the OS
     */
    restart() {
        console.log('[OSCore] Restarting...');

        EventBus.publish('os.restart', {});

        // Similar to shutdown but reload immediately
        const desktop = document.getElementById('desktop');
        desktop.style.transition = 'opacity 0.3s';
        desktop.style.opacity = '0';

        setTimeout(() => {
            location.reload();
        }, 300);
    },

    /**
     * Get OS info
     * @returns {object} - OS information
     */
    getInfo() {
        const currentTheme = ThemeEngine.getCurrentTheme();
        const storageInfo = StateManager.getStorageInfo();
        const bootCount = StateManager.load('boot-count', 0);

        return {
            name: currentTheme.name,
            version: this.version,
            theme: currentTheme.name,
            themeVersion: currentTheme.version,
            isBooted: this.isBooted,
            bootCount: bootCount,
            storage: storageInfo,
            uptime: this.isBooted ? Date.now() - this.bootStartTime : 0
        };
    },

    /**
     * Get system stats (for debug panel)
     * @returns {object} - System statistics
     */
    getStats() {
        return {
            info: this.getInfo(),
            eventBus: {
                events: EventBus.getAllEvents().length,
                history: EventBus.getHistory().length
            },
            fileSystem: FileSystem.getStructure(),
            windows: WindowManager ? WindowManager.getWindowCount() : 0
        };
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = OSCore;
}
