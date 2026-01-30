/**
 * AchievementManager.js - Achievement System
 * 
 * Tracks user achievements and displays notifications
 * Integrates with EventBus for achievement triggers
 * 
 * Usage:
 *   AchievementManager.init();
 *   EventBus.publish('achievement.unlock', { id: 'first-boot' });
 */

const AchievementManager = {
    // Achievement definitions
    achievements: {
        'first-boot': {
            id: 'first-boot',
            name: 'Welcome!',
            description: 'Opened KairoOS for the first time',
            icon: '🎉',
            unlocked: false
        },
        'explorer': {
            id: 'explorer',
            name: 'Explorer',
            description: 'Opened 5 different applications',
            icon: '🔍',
            unlocked: false,
            progress: 0,
            target: 5
        },
        'multitasker': {
            id: 'multitasker',
            name: 'Multitasker',
            description: 'Had 3 windows open at the same time',
            icon: '⚡',
            unlocked: false
        },
        'theme-switcher': {
            id: 'theme-switcher',
            name: 'Style Master',
            description: 'Changed the OS theme',
            icon: '🎨',
            unlocked: false
        },
        'file-creator': {
            id: 'file-creator',
            name: 'File Creator',
            description: 'Created your first file',
            icon: '📄',
            unlocked: false
        },
        'gamer': {
            id: 'gamer',
            name: 'Gamer',
            description: 'Played a game',
            icon: '🎮',
            unlocked: false
        },
        'power-user': {
            id: 'power-user',
            name: 'Power User',
            description: 'Used the terminal',
            icon: '💻',
            unlocked: false
        },
        'artist': {
            id: 'artist',
            name: 'Artist',
            description: 'Created a drawing in Paint',
            icon: '🎨',
            unlocked: false
        },
        'calculator-user': {
            id: 'calculator-user',
            name: 'Number Cruncher',
            description: 'Performed a calculation',
            icon: '🔢',
            unlocked: false
        },
        'veteran': {
            id: 'veteran',
            name: 'Veteran',
            description: 'Booted KairoOS 10 times',
            icon: '⭐',
            unlocked: false,
            progress: 0,
            target: 10
        },
        'debug-master': {
            id: 'debug-master',
            name: 'Debug Master',
            description: 'Opened the debug panel',
            icon: '🐛',
            unlocked: false
        }
    },

    // Unlocked achievements
    unlockedAchievements: [],

    /**
     * Initialize the achievement system
     */
    init() {
        console.log('[AchievementManager] Initializing...');

        // Load saved achievements
        this.loadAchievements();

        // Subscribe to achievement events
        this.setupEventListeners();

        // Update UI
        this.updateAchievementIndicator();

        console.log('[AchievementManager] Initialized');
    },

    /**
     * Load achievements from storage
     */
    loadAchievements() {
        const saved = StateManager.load('achievements', {});

        // Merge saved data with achievement definitions
        for (let id in this.achievements) {
            if (saved[id]) {
                this.achievements[id].unlocked = saved[id].unlocked || false;
                this.achievements[id].progress = saved[id].progress || 0;
                this.achievements[id].unlockedAt = saved[id].unlockedAt;

                if (this.achievements[id].unlocked) {
                    this.unlockedAchievements.push(id);
                }
            }
        }
    },

    /**
     * Save achievements to storage
     */
    saveAchievements() {
        const toSave = {};
        for (let id in this.achievements) {
            toSave[id] = {
                unlocked: this.achievements[id].unlocked,
                progress: this.achievements[id].progress || 0,
                unlockedAt: this.achievements[id].unlockedAt
            };
        }
        StateManager.save('achievements', toSave);
    },

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Listen for achievement unlock requests
        EventBus.subscribe('achievement.unlock', (data) => {
            this.unlockAchievement(data.id);
        });

        // Listen for achievement progress updates
        EventBus.subscribe('achievement.progress', (data) => {
            this.updateProgress(data.id, data.increment);
        });

        // Listen for specific events that trigger achievements
        EventBus.subscribe('app.opened', (data) => {
            this.checkExplorerAchievement();

            // Check for specific app achievements
            if (data.appId === 'terminal') {
                this.unlockAchievement('power-user');
            } else if (data.appId === 'paint') {
                this.unlockAchievement('artist');
            } else if (data.appId === 'calculator') {
                this.unlockAchievement('calculator-user');
            } else if (data.appId && data.appId.includes('game')) {
                this.unlockAchievement('gamer');
            }
        });

        EventBus.subscribe('window.created', () => {
            this.checkMultitaskerAchievement();
        });

        EventBus.subscribe('theme.changed', () => {
            this.unlockAchievement('theme-switcher');
        });

        EventBus.subscribe('file.created', () => {
            this.unlockAchievement('file-creator');
        });

        EventBus.subscribe('debug.opened', () => {
            this.unlockAchievement('debug-master');
        });

        EventBus.subscribe('os.boot.complete', () => {
            this.checkVeteranAchievement();
        });
    },

    /**
     * Unlock an achievement
     * @param {string} id - Achievement ID
     */
    unlockAchievement(id) {
        const achievement = this.achievements[id];

        if (!achievement) {
            console.warn(`[AchievementManager] Achievement not found: ${id}`);
            return;
        }

        if (achievement.unlocked) {
            return; // Already unlocked
        }

        // Unlock the achievement
        achievement.unlocked = true;
        achievement.unlockedAt = new Date().toISOString();
        this.unlockedAchievements.push(id);

        // Save to storage
        this.saveAchievements();

        // Show notification
        this.showAchievementToast(achievement);

        // Update UI
        this.updateAchievementIndicator();

        // Publish event
        EventBus.publish('achievement.unlocked', {
            id: id,
            achievement: achievement
        });

        console.log(`[AchievementManager] Achievement unlocked: ${achievement.name}`);
    },

    /**
     * Update achievement progress
     * @param {string} id - Achievement ID
     * @param {number} increment - Amount to increment (default 1)
     */
    updateProgress(id, increment = 1) {
        const achievement = this.achievements[id];

        if (!achievement || achievement.unlocked) {
            return;
        }

        if (!achievement.target) {
            return; // Not a progress-based achievement
        }

        achievement.progress = (achievement.progress || 0) + increment;

        // Check if target reached
        if (achievement.progress >= achievement.target) {
            this.unlockAchievement(id);
        } else {
            this.saveAchievements();
        }
    },

    /**
     * Check explorer achievement (opened 5 different apps)
     */
    checkExplorerAchievement() {
        const openedApps = StateManager.load('opened-apps', []);
        if (openedApps.length >= 5) {
            this.unlockAchievement('explorer');
        }
    },

    /**
     * Check multitasker achievement (3 windows open)
     */
    checkMultitaskerAchievement() {
        if (typeof WindowManager !== 'undefined') {
            const windowCount = WindowManager.getWindowCount();
            if (windowCount >= 3) {
                this.unlockAchievement('multitasker');
            }
        }
    },

    /**
     * Check veteran achievement (10 boots)
     */
    checkVeteranAchievement() {
        const bootCount = StateManager.load('boot-count', 0);
        if (bootCount >= 10) {
            this.unlockAchievement('veteran');
        }
    },

    /**
     * Show achievement toast notification
     * @param {object} achievement - Achievement object
     */
    showAchievementToast(achievement) {
        const toast = document.getElementById('achievement-toast');
        const title = toast.querySelector('.achievement-title');
        const description = toast.querySelector('.achievement-description');
        const icon = toast.querySelector('.achievement-icon');

        // Update content
        title.textContent = achievement.name;
        description.textContent = achievement.description;
        icon.textContent = achievement.icon;

        // Show toast
        toast.style.display = 'flex';
        toast.classList.add('show');

        // Play sound (if available)
        this.playAchievementSound();

        // Hide after 4 seconds
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                toast.style.display = 'none';
            }, 300);
        }, 4000);
    },

    /**
     * Play achievement sound
     */
    playAchievementSound() {
        // Optional: Add sound effect
        // const audio = new Audio('sounds/achievement.mp3');
        // audio.play().catch(() => {});
    },

    /**
     * Update achievement indicator in taskbar
     */
    updateAchievementIndicator() {
        const indicator = document.getElementById('achievement-indicator');
        if (!indicator) return;

        const total = Object.keys(this.achievements).length;
        const unlocked = this.unlockedAchievements.length;

        indicator.title = `Achievements: ${unlocked}/${total}`;

        // Add click handler to show achievements
        indicator.onclick = () => {
            this.showAchievementPanel();
        };
    },

    /**
     * Show achievement panel (could be a window or modal)
     */
    showAchievementPanel() {
        // This could open a window showing all achievements
        // For now, we'll just log to console
        console.log('[AchievementManager] Achievements:', this.achievements);

        // TODO: Create a proper achievement viewer window
        EventBus.publish('app.launch', {
            appId: 'achievements',
            title: 'Achievements',
            content: this.generateAchievementHTML()
        });
    },

    /**
     * Generate HTML for achievement panel
     * @returns {string} - HTML content
     */
    generateAchievementHTML() {
        let html = '<div class="achievement-panel">';
        html += '<h2>Achievements</h2>';
        html += '<div class="achievement-list">';

        for (let id in this.achievements) {
            const ach = this.achievements[id];
            const locked = !ach.unlocked;
            const progressBar = ach.target ? `
                <div class="achievement-progress">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${(ach.progress / ach.target) * 100}%"></div>
                    </div>
                    <span>${ach.progress}/${ach.target}</span>
                </div>
            ` : '';

            html += `
                <div class="achievement-item ${locked ? 'locked' : 'unlocked'}">
                    <div class="achievement-icon">${locked ? '🔒' : ach.icon}</div>
                    <div class="achievement-info">
                        <h3>${locked ? '???' : ach.name}</h3>
                        <p>${locked ? 'Hidden achievement' : ach.description}</p>
                        ${progressBar}
                    </div>
                </div>
            `;
        }

        html += '</div></div>';
        return html;
    },

    /**
     * Get achievement stats
     * @returns {object} - Achievement statistics
     */
    getStats() {
        return {
            total: Object.keys(this.achievements).length,
            unlocked: this.unlockedAchievements.length,
            locked: Object.keys(this.achievements).length - this.unlockedAchievements.length,
            percentage: Math.round((this.unlockedAchievements.length / Object.keys(this.achievements).length) * 100)
        };
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AchievementManager;
}
