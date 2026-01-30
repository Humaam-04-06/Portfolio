/**
 * OnboardingManager.js - First-Time User Onboarding
 * 
 * Guides new users through KairoOS features
 * Shows interactive tutorial on first boot
 * 
 * Usage:
 *   OnboardingManager.init();
 *   OnboardingManager.start();
 */

const OnboardingManager = {
    currentStep: 0,
    totalSteps: 5,
    isActive: false,

    // Onboarding steps
    steps: [
        {
            title: 'Welcome to KairoOS!',
            description: 'This is an interactive portfolio designed to look like a desktop operating system. Let me show you around!',
            target: null,
            position: 'center',
            action: null
        },
        {
            title: 'Desktop',
            description: 'This is your desktop. You can right-click anywhere to access the context menu and customize your experience.',
            target: '#desktop',
            position: 'center',
            action: null
        },
        {
            title: 'Taskbar',
            description: 'The taskbar at the bottom shows running apps, the Start menu, and system tray. Click the Start button to see available applications.',
            target: '#taskbar',
            position: 'top',
            action: null
        },
        {
            title: 'Windows',
            description: 'Applications open in windows that you can drag, resize, minimize, and close - just like a real OS!',
            target: '#windows-container',
            position: 'center',
            action: null
        },
        {
            title: 'Explore & Enjoy!',
            description: 'Try opening apps from the Start menu, play games, change themes in Settings, and unlock achievements. Have fun exploring!',
            target: null,
            position: 'center',
            action: () => {
                // Unlock onboarding complete achievement
                EventBus.publish('achievement.unlock', {
                    id: 'first-boot'
                });
            }
        }
    ],

    /**
     * Initialize onboarding manager
     */
    init() {
        console.log('[OnboardingManager] Initialized');
    },

    /**
     * Start onboarding tutorial
     */
    start() {
        console.log('[OnboardingManager] Starting onboarding...');

        this.isActive = true;
        this.currentStep = 0;

        // Create onboarding UI
        this.createOnboardingUI();

        // Show first step
        this.showStep(0);

        // Publish event
        EventBus.publish('onboarding.started', {});
    },

    /**
     * Create onboarding UI
     */
    createOnboardingUI() {
        const modal = document.getElementById('onboarding-modal');
        if (!modal) return;

        modal.innerHTML = `
            <div class="onboarding-overlay"></div>
            <div class="onboarding-spotlight"></div>
            <div class="onboarding-tooltip">
                <div class="onboarding-content">
                    <h2 class="onboarding-title"></h2>
                    <p class="onboarding-description"></p>
                    <div class="onboarding-progress">
                        <div class="progress-dots"></div>
                    </div>
                </div>
                <div class="onboarding-actions">
                    <button class="btn-skip" id="onboarding-skip">Skip Tutorial</button>
                    <div class="onboarding-nav">
                        <button class="btn-prev" id="onboarding-prev" disabled>Previous</button>
                        <button class="btn-next" id="onboarding-next">Next</button>
                    </div>
                </div>
            </div>
        `;

        // Setup event listeners
        document.getElementById('onboarding-skip').addEventListener('click', () => {
            this.skip();
        });

        document.getElementById('onboarding-prev').addEventListener('click', () => {
            this.previousStep();
        });

        document.getElementById('onboarding-next').addEventListener('click', () => {
            this.nextStep();
        });

        // Show modal
        modal.style.display = 'block';
    },

    /**
     * Show specific step
     * @param {number} stepIndex - Step index
     */
    showStep(stepIndex) {
        if (stepIndex < 0 || stepIndex >= this.totalSteps) return;

        this.currentStep = stepIndex;
        const step = this.steps[stepIndex];

        // Update content
        const modal = document.getElementById('onboarding-modal');
        const title = modal.querySelector('.onboarding-title');
        const description = modal.querySelector('.onboarding-description');
        const tooltip = modal.querySelector('.onboarding-tooltip');
        const spotlight = modal.querySelector('.onboarding-spotlight');
        const nextBtn = document.getElementById('onboarding-next');
        const prevBtn = document.getElementById('onboarding-prev');

        title.textContent = step.title;
        description.textContent = step.description;

        // Update progress dots
        this.updateProgressDots();

        // Update button states
        prevBtn.disabled = stepIndex === 0;
        nextBtn.textContent = stepIndex === this.totalSteps - 1 ? 'Finish' : 'Next';

        // Position tooltip and spotlight
        if (step.target) {
            const target = document.querySelector(step.target);
            if (target) {
                const rect = target.getBoundingClientRect();

                // Position spotlight
                spotlight.style.display = 'block';
                spotlight.style.left = rect.left + 'px';
                spotlight.style.top = rect.top + 'px';
                spotlight.style.width = rect.width + 'px';
                spotlight.style.height = rect.height + 'px';

                // Position tooltip
                this.positionTooltip(tooltip, rect, step.position);
            }
        } else {
            // Center tooltip
            spotlight.style.display = 'none';
            tooltip.style.left = '50%';
            tooltip.style.top = '50%';
            tooltip.style.transform = 'translate(-50%, -50%)';
        }

        // Execute step action if any
        if (step.action) {
            step.action();
        }
    },

    /**
     * Position tooltip relative to target
     * @param {HTMLElement} tooltip - Tooltip element
     * @param {DOMRect} targetRect - Target element rect
     * @param {string} position - Position (top, bottom, left, right, center)
     */
    positionTooltip(tooltip, targetRect, position) {
        const tooltipRect = tooltip.getBoundingClientRect();
        const margin = 20;

        switch (position) {
            case 'top':
                tooltip.style.left = targetRect.left + (targetRect.width / 2) + 'px';
                tooltip.style.top = targetRect.top - tooltipRect.height - margin + 'px';
                tooltip.style.transform = 'translateX(-50%)';
                break;
            case 'bottom':
                tooltip.style.left = targetRect.left + (targetRect.width / 2) + 'px';
                tooltip.style.top = targetRect.bottom + margin + 'px';
                tooltip.style.transform = 'translateX(-50%)';
                break;
            case 'left':
                tooltip.style.left = targetRect.left - tooltipRect.width - margin + 'px';
                tooltip.style.top = targetRect.top + (targetRect.height / 2) + 'px';
                tooltip.style.transform = 'translateY(-50%)';
                break;
            case 'right':
                tooltip.style.left = targetRect.right + margin + 'px';
                tooltip.style.top = targetRect.top + (targetRect.height / 2) + 'px';
                tooltip.style.transform = 'translateY(-50%)';
                break;
            default: // center
                tooltip.style.left = '50%';
                tooltip.style.top = '50%';
                tooltip.style.transform = 'translate(-50%, -50%)';
        }
    },

    /**
     * Update progress dots
     */
    updateProgressDots() {
        const container = document.querySelector('.progress-dots');
        if (!container) return;

        let html = '';
        for (let i = 0; i < this.totalSteps; i++) {
            const active = i === this.currentStep ? 'active' : '';
            const completed = i < this.currentStep ? 'completed' : '';
            html += `<span class="progress-dot ${active} ${completed}"></span>`;
        }
        container.innerHTML = html;
    },

    /**
     * Go to next step
     */
    nextStep() {
        if (this.currentStep < this.totalSteps - 1) {
            this.showStep(this.currentStep + 1);
        } else {
            this.complete();
        }
    },

    /**
     * Go to previous step
     */
    previousStep() {
        if (this.currentStep > 0) {
            this.showStep(this.currentStep - 1);
        }
    },

    /**
     * Skip onboarding
     */
    skip() {
        if (confirm('Are you sure you want to skip the tutorial?')) {
            this.complete();
        }
    },

    /**
     * Complete onboarding
     */
    complete() {
        console.log('[OnboardingManager] Onboarding completed');

        // Hide modal
        const modal = document.getElementById('onboarding-modal');
        modal.style.display = 'none';

        // Mark as completed
        this.isActive = false;
        StateManager.save('onboarding-completed', true);

        // Publish event
        EventBus.publish('onboarding.completed', {});

        // Unlock achievement if not skipped
        if (this.currentStep === this.totalSteps - 1) {
            EventBus.publish('achievement.unlock', {
                id: 'first-boot'
            });
        }
    },

    /**
     * Check if onboarding is completed
     * @returns {boolean} - True if completed
     */
    isCompleted() {
        return StateManager.load('onboarding-completed', false);
    },

    /**
     * Reset onboarding (for testing)
     */
    reset() {
        StateManager.save('onboarding-completed', false);
        console.log('[OnboardingManager] Onboarding reset');
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = OnboardingManager;
}
