/**
 * Browser.js - Browser Application
 * 
 * Simple web browser with iframe
 * 
 * Usage:
 *   Browser.launch();
 */

const Browser = {
    windowId: null,
    currentUrl: '',
    history: [],
    historyIndex: -1,

    /**
     * Launch Browser
     * @param {object} params - Launch parameters
     */
    launch(params = {}) {
        const startUrl = params.url || 'https://www.example.com';

        // Create window
        this.windowId = WindowManager.createWindow({
            title: 'Browser',
            icon: '🌐',
            width: 900,
            height: 700,
            content: this.createContent(),
            onClose: () => {
                this.onClose();
            }
        });

        // Setup event listeners
        this.setupEventListeners();

        // Navigate to start URL
        setTimeout(() => {
            this.navigate(startUrl);
        }, 100);
    },

    /**
     * Create browser content
     * @returns {string} - HTML content
     */
    createContent() {
        return `
            <div class="browser-container">
                <div class="browser-toolbar">
                    <button class="btn-browser" id="browser-back" title="Back" disabled>◀</button>
                    <button class="btn-browser" id="browser-forward" title="Forward" disabled>▶</button>
                    <button class="btn-browser" id="browser-refresh" title="Refresh">🔄</button>
                    <button class="btn-browser" id="browser-home" title="Home">🏠</button>
                    
                    <div class="browser-address-bar">
                        <span class="address-icon">🔒</span>
                        <input type="text" id="browser-url" class="browser-url-input" placeholder="Enter URL...">
                        <button class="btn-go" id="browser-go">Go</button>
                    </div>
                    
                    <button class="btn-browser" id="browser-external" title="Open in External Browser">🔗</button>
                </div>
                
                <div class="browser-quicklinks">
                    <button class="btn-quicklink" data-url="https://www.youtube.com">📺 YouTube ↗</button>
                    <button class="btn-quicklink" data-url="https://www.wikipedia.org">📖 Wikipedia ↗</button>
                    <button class="btn-quicklink" data-url="https://github.com/Humaam-04-06">💻 GitHub ↗</button>
                    <button class="btn-quicklink" data-url="https://www.google.com">🔍 Google ↗</button>
                </div>
                
                <div class="browser-content">
                    <iframe id="browser-iframe" class="browser-iframe" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe>
                </div>
                
                <div class="browser-statusbar">
                    <span id="browser-status">Ready</span>
                </div>
            </div>
        `;
    },

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Navigation buttons
        document.getElementById('browser-back')?.addEventListener('click', () => {
            this.goBack();
        });

        document.getElementById('browser-forward')?.addEventListener('click', () => {
            this.goForward();
        });

        document.getElementById('browser-refresh')?.addEventListener('click', () => {
            this.refresh();
        });

        document.getElementById('browser-home')?.addEventListener('click', () => {
            this.navigate('https://www.example.com');
        });

        // URL input
        const urlInput = document.getElementById('browser-url');
        if (urlInput) {
            urlInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.navigateFromInput();
                }
            });
        }

        // Go button
        document.getElementById('browser-go')?.addEventListener('click', () => {
            this.navigateFromInput();
        });

        // Iframe load event
        const iframe = document.getElementById('browser-iframe');
        if (iframe) {
            iframe.addEventListener('load', () => {
                this.onIframeLoad();
            });
        }

        // External browser button
        document.getElementById('browser-external')?.addEventListener('click', () => {
            if (this.currentUrl) {
                window.open(this.currentUrl, '_blank');
                this.setStatus('Opened in external browser');
            }
        });

        // Quick links - open external sites in new tab
        document.querySelectorAll('.btn-quicklink').forEach(btn => {
            btn.addEventListener('click', () => {
                const url = btn.dataset.url;
                if (url) {
                    // External websites don't allow iframe embedding, so open in new tab
                    window.open(url, '_blank');
                    this.setStatus(`Opening ${url} in external browser...`);
                }
            });
        });
    },

    /**
     * Navigate to URL
     * @param {string} url - URL to navigate to
     */
    navigate(url) {
        // Validate and format URL
        let formattedUrl = url.trim();

        if (!formattedUrl) return;

        // Add protocol if missing
        if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
            // Check if it looks like a domain
            if (formattedUrl.includes('.') && !formattedUrl.includes(' ')) {
                formattedUrl = 'https://' + formattedUrl;
            } else {
                // Treat as search query
                formattedUrl = `https://www.google.com/search?q=${encodeURIComponent(formattedUrl)}`;
            }
        }

        this.currentUrl = formattedUrl;

        // Update URL input
        const urlInput = document.getElementById('browser-url');
        if (urlInput) {
            urlInput.value = formattedUrl;
        }

        // Update iframe
        const iframe = document.getElementById('browser-iframe');
        if (iframe) {
            this.setStatus('Loading...');
            iframe.src = formattedUrl;
        }

        // Add to history
        if (this.historyIndex < this.history.length - 1) {
            this.history = this.history.slice(0, this.historyIndex + 1);
        }
        this.history.push(formattedUrl);
        this.historyIndex = this.history.length - 1;

        // Update navigation buttons
        this.updateNavigationButtons();
    },

    /**
     * Navigate from URL input
     */
    navigateFromInput() {
        const urlInput = document.getElementById('browser-url');
        if (urlInput) {
            this.navigate(urlInput.value);
        }
    },

    /**
     * Go back in history
     */
    goBack() {
        if (this.historyIndex > 0) {
            this.historyIndex--;
            const url = this.history[this.historyIndex];
            this.currentUrl = url;

            const urlInput = document.getElementById('browser-url');
            if (urlInput) {
                urlInput.value = url;
            }

            const iframe = document.getElementById('browser-iframe');
            if (iframe) {
                iframe.src = url;
            }

            this.updateNavigationButtons();
        }
    },

    /**
     * Go forward in history
     */
    goForward() {
        if (this.historyIndex < this.history.length - 1) {
            this.historyIndex++;
            const url = this.history[this.historyIndex];
            this.currentUrl = url;

            const urlInput = document.getElementById('browser-url');
            if (urlInput) {
                urlInput.value = url;
            }

            const iframe = document.getElementById('browser-iframe');
            if (iframe) {
                iframe.src = url;
            }

            this.updateNavigationButtons();
        }
    },

    /**
     * Refresh current page
     */
    refresh() {
        const iframe = document.getElementById('browser-iframe');
        if (iframe && iframe.src) {
            iframe.src = iframe.src;
        }
    },

    /**
     * Update navigation button states
     */
    updateNavigationButtons() {
        const backBtn = document.getElementById('browser-back');
        const forwardBtn = document.getElementById('browser-forward');

        if (backBtn) {
            backBtn.disabled = this.historyIndex <= 0;
        }

        if (forwardBtn) {
            forwardBtn.disabled = this.historyIndex >= this.history.length - 1;
        }
    },

    /**
     * Handle iframe load
     */
    onIframeLoad() {
        this.setStatus('Done');
    },

    /**
     * Set status message
     * @param {string} message - Status message
     */
    setStatus(message) {
        const status = document.getElementById('browser-status');
        if (status) {
            status.textContent = message;
        }
    },

    /**
     * Handle window close
     */
    onClose() {
        this.windowId = null;
        this.currentUrl = '';
        this.history = [];
        this.historyIndex = -1;
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Browser;
}
