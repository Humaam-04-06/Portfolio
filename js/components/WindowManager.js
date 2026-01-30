/**
 * WindowManager.js - Complete Window Management System
 * 
 * THIS IS THE MOST IMPORTANT COMPONENT
 * Handles all window operations: create, drag, resize, minimize, maximize, close
 * Z-index management for window stacking
 * Window state persistence
 * 
 * Usage:
 *   WindowManager.createWindow({ appId: 'notepad', title: 'Notepad', content: '<div>...</div>' });
 *   WindowManager.closeWindow(windowId);
 */

const WindowManager = {
    // Active windows
    windows: {},

    // Z-index counter for stacking
    zIndexCounter: 1000,

    // Active window ID
    activeWindowId: null,

    // Minimized windows
    minimizedWindows: new Set(),

    /**
     * Initialize Window Manager
     */
    init() {
        console.log('[WindowManager] Initialized');

        // Subscribe to app open events
        EventBus.subscribe('app.open', (data) => {
            this.createWindow(data);
        });

        // Subscribe to window close events
        EventBus.subscribe('window.close', (data) => {
            this.closeWindow(data.windowId);
        });
    },

    /**
     * Create a new window
     * @param {object} options - Window options
     * @returns {string} - Window ID
     */
    createWindow(options) {
        const {
            appId,
            title = 'Window',
            icon = '📄',
            content = '',
            width = 600,
            height = 400,
            resizable = true,
            maximizable = true,
            minimizable = true,
            x = null,
            y = null,
            onClose = null
        } = options;

        // Generate unique window ID
        const windowId = `window-${appId}-${Date.now()}`;

        // Calculate position (center if not specified)
        const posX = x !== null ? x : (window.innerWidth - width) / 2;
        const posY = y !== null ? y : (window.innerHeight - height - 50) / 2; // 50px for taskbar

        // Create window HTML
        const windowHtml = `
            <div class="window" id="${windowId}" data-app-id="${appId}" 
                 style="width: ${width}px; height: ${height}px; left: ${posX}px; top: ${posY}px; z-index: ${++this.zIndexCounter}">
                
                <div class="window-titlebar">
                    <div class="window-title-content">
                        <span class="window-icon">${icon}</span>
                        <span class="window-title">${title}</span>
                    </div>
                    <div class="window-controls">
                        ${minimizable ? '<button class="btn-window-control btn-minimize" title="Minimize">_</button>' : ''}
                        ${maximizable ? '<button class="btn-window-control btn-maximize" title="Maximize">□</button>' : ''}
                        <button class="btn-window-control btn-close" title="Close">×</button>
                    </div>
                </div>
                
                <div class="window-content">
                    ${content}
                </div>
                
            </div>
        `;

        // Add to DOM
        const container = document.getElementById('windows-container');
        container.insertAdjacentHTML('beforeend', windowHtml);

        // Get window element
        const windowElement = document.getElementById(windowId);

        // Store window data
        this.windows[windowId] = {
            id: windowId,
            appId: appId,
            title: title,
            element: windowElement,
            isMaximized: false,
            isMinimized: false,
            originalPosition: { x: posX, y: posY, width, height },
            resizable: resizable,
            maximizable: maximizable,
            minimizable: minimizable,
            onClose: onClose
        };

        // Make window draggable
        this.makeDraggable(windowId);

        // Make window resizable
        if (resizable) {
            this.makeResizable(windowId);
        }

        // Attach event listeners
        this.attachWindowEvents(windowId);

        // Bring to front
        this.bringToFront(windowId);

        // Play window open sound
        if (typeof SoundManager !== 'undefined') {
            SoundManager.play('windowOpen');
        }

        // Publish event
        EventBus.publish('window.created', { windowId, appId, title });

        console.log(`[WindowManager] Created window: ${windowId}`);

        return windowId;
    },

    /**
     * Make window draggable
     * @param {string} windowId - Window ID
     */
    makeDraggable(windowId) {
        const windowElement = $(`#${windowId}`);

        windowElement.draggable({
            handle: '.window-titlebar',
            containment: '#desktop',
            start: (event, ui) => {
                this.bringToFront(windowId);
                EventBus.publish('window.drag.start', { windowId });
            },
            drag: (event, ui) => {
                // Optional: publish drag event for debug
            },
            stop: (event, ui) => {
                EventBus.publish('window.drag.stop', {
                    windowId,
                    position: ui.position
                });
            }
        });
    },

    /**
     * Make window resizable
     * @param {string} windowId - Window ID
     */
    makeResizable(windowId) {
        const windowElement = $(`#${windowId}`);

        windowElement.resizable({
            handles: 'all',
            minWidth: 300,
            minHeight: 200,
            start: (event, ui) => {
                EventBus.publish('window.resize.start', { windowId });
            },
            resize: (event, ui) => {
                // Optional: publish resize event
            },
            stop: (event, ui) => {
                EventBus.publish('window.resize.stop', {
                    windowId,
                    size: ui.size
                });
            }
        });
    },

    /**
     * Attach event listeners to window controls
     * @param {string} windowId - Window ID
     */
    attachWindowEvents(windowId) {
        const windowElement = document.getElementById(windowId);

        // Click anywhere on window to bring to front
        windowElement.addEventListener('mousedown', () => {
            this.bringToFront(windowId);
        });

        // Close button
        const closeBtn = windowElement.querySelector('.btn-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.closeWindow(windowId);
            });
        }

        // Minimize button
        const minimizeBtn = windowElement.querySelector('.btn-minimize');
        if (minimizeBtn) {
            minimizeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.minimizeWindow(windowId);
            });
        }

        // Maximize button
        const maximizeBtn = windowElement.querySelector('.btn-maximize');
        if (maximizeBtn) {
            maximizeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleMaximize(windowId);
            });
        }

        // Double-click titlebar to maximize
        const titlebar = windowElement.querySelector('.window-titlebar');
        if (titlebar && this.windows[windowId].maximizable) {
            titlebar.addEventListener('dblclick', () => {
                this.toggleMaximize(windowId);
            });
        }
    },

    /**
     * Bring window to front
     * @param {string} windowId - Window ID
     */
    bringToFront(windowId) {
        // Remove active class from all windows
        Object.keys(this.windows).forEach(id => {
            this.windows[id].element.classList.remove('active');
        });

        // Add active class and update z-index
        const window = this.windows[windowId];
        if (window) {
            window.element.classList.add('active');
            window.element.style.zIndex = ++this.zIndexCounter;
            this.activeWindowId = windowId;

            EventBus.publish('window.focused', { windowId });
        }
    },

    /**
     * Close window
     * @param {string} windowId - Window ID
     */
    closeWindow(windowId) {
        const window = this.windows[windowId];
        if (!window) return;

        // Play window close sound
        if (typeof SoundManager !== 'undefined') {
            SoundManager.play('windowClose');
        }

        // Animate close
        window.element.style.transition = 'opacity 0.2s, transform 0.2s';
        window.element.style.opacity = '0';
        window.element.style.transform = 'scale(0.9)';

        setTimeout(() => {
            // Call onClose callback if exists
            if (window.onClose && typeof window.onClose === 'function') {
                window.onClose();
            }

            // Remove from DOM
            window.element.remove();

            // Remove from windows object
            delete this.windows[windowId];

            // Remove from minimized set
            this.minimizedWindows.delete(windowId);

            // Publish event
            EventBus.publish('window.destroyed', {
                windowId,
                appId: window.appId
            });

            console.log(`[WindowManager] Closed window: ${windowId}`);
        }, 200);
    },

    /**
     * Minimize window
     * @param {string} windowId - Window ID
     */
    minimizeWindow(windowId) {
        const window = this.windows[windowId];
        if (!window) return;

        // Play minimize sound
        if (typeof SoundManager !== 'undefined') {
            SoundManager.play('minimize');
        }

        // Animate minimize to taskbar
        window.element.style.transition = 'opacity 0.2s, transform 0.2s';
        window.element.style.opacity = '0';
        window.element.style.transform = 'scale(0.1) translateY(500px)';

        setTimeout(() => {
            window.element.style.display = 'none';
            window.isMinimized = true;
            this.minimizedWindows.add(windowId);

            EventBus.publish('window.minimized', { windowId });

            console.log(`[WindowManager] Minimized window: ${windowId}`);
        }, 200);
    },

    /**
     * Restore minimized window
     * @param {string} windowId - Window ID
     */
    restoreWindow(windowId) {
        const window = this.windows[windowId];
        if (!window) return;

        window.element.style.display = 'block';

        setTimeout(() => {
            window.element.style.transition = 'opacity 0.2s, transform 0.2s';
            window.element.style.opacity = '1';
            window.element.style.transform = 'scale(1) translateY(0)';
            window.isMinimized = false;
            this.minimizedWindows.delete(windowId);

            this.bringToFront(windowId);

            EventBus.publish('window.restored', { windowId });

            console.log(`[WindowManager] Restored window: ${windowId}`);
        }, 50);
    },

    /**
     * Toggle maximize/restore window
     * @param {string} windowId - Window ID
     */
    toggleMaximize(windowId) {
        const window = this.windows[windowId];
        if (!window) return;

        if (window.isMaximized) {
            this.restoreFromMaximize(windowId);
        } else {
            this.maximizeWindow(windowId);
        }
    },

    /**
     * Maximize window
     * @param {string} windowId - Window ID
     */
    maximizeWindow(windowId) {
        const window = this.windows[windowId];
        if (!window) return;

        // Play maximize sound
        if (typeof SoundManager !== 'undefined') {
            SoundManager.play('maximize');
        }

        // Store original position and size
        const element = window.element;
        window.originalPosition = {
            x: parseInt(element.style.left),
            y: parseInt(element.style.top),
            width: element.offsetWidth,
            height: element.offsetHeight
        };

        // Maximize to full desktop (minus taskbar)
        element.style.transition = 'all 0.2s';
        element.style.left = '0px';
        element.style.top = '0px';
        element.style.width = '100%';
        element.style.height = 'calc(100% - 40px)'; // 40px for taskbar

        window.isMaximized = true;

        EventBus.publish('window.maximized', { windowId });
    },

    /**
     * Restore from maximize
     * @param {string} windowId - Window ID
     */
    restoreFromMaximize(windowId) {
        const window = this.windows[windowId];
        if (!window) return;

        const element = window.element;
        const original = window.originalPosition;

        element.style.transition = 'all 0.2s';
        element.style.left = original.x + 'px';
        element.style.top = original.y + 'px';
        element.style.width = original.width + 'px';
        element.style.height = original.height + 'px';

        window.isMaximized = false;

        EventBus.publish('window.restored', { windowId });
    },

    /**
     * Set window title
     * @param {string} windowId - Window ID
     * @param {string} title - New title
     */
    setWindowTitle(windowId, title) {
        const window = this.windows[windowId];
        if (!window) return;

        window.title = title;
        const titleElement = window.element.querySelector('.window-title');
        if (titleElement) {
            titleElement.textContent = title;
        }
    },

    /**
     * Check if window is active
     * @param {string} windowId - Window ID
     * @returns {boolean} - True if window is active
     */
    isWindowActive(windowId) {
        return this.activeWindowId === windowId;
    },

    /**
     * Get window by ID
     * @param {string} windowId - Window ID
     * @returns {object|null} - Window object or null
     */
    getWindow(windowId) {
        return this.windows[windowId] || null;
    },

    /**
     * Get all windows
     * @returns {object} - All windows
     */
    getAllWindows() {
        return this.windows;
    },

    /**
     * Get window count
     * @returns {number} - Number of open windows
     */
    getWindowCount() {
        return Object.keys(this.windows).length;
    },

    /**
     * Get windows by app ID
     * @param {string} appId - App ID
     * @returns {array} - Array of windows for that app
     */
    getWindowsByApp(appId) {
        return Object.values(this.windows).filter(w => w.appId === appId);
    },

    /**
     * Close all windows
     */
    closeAllWindows() {
        Object.keys(this.windows).forEach(windowId => {
            this.closeWindow(windowId);
        });
    },

    /**
     * Get window stack (for debug panel)
     * @returns {array} - Array of windows sorted by z-index
     */
    getWindowStack() {
        return Object.values(this.windows)
            .sort((a, b) => {
                const zIndexA = parseInt(a.element.style.zIndex);
                const zIndexB = parseInt(b.element.style.zIndex);
                return zIndexB - zIndexA;
            })
            .map(w => ({
                id: w.id,
                appId: w.appId,
                title: w.title,
                zIndex: parseInt(w.element.style.zIndex),
                isActive: w.id === this.activeWindowId,
                isMinimized: w.isMinimized,
                isMaximized: w.isMaximized
            }));
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = WindowManager;
}
