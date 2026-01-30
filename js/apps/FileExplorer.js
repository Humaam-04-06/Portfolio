/**
 * FileExplorer.js - File Explorer Application
 * 
 * Browse and manage files in the virtual filesystem
 * 
 * Usage:
 *   FileExplorer.launch();
 */

const FileExplorer = {
    windowId: null,
    currentPath: '/',
    selectedItem: null,

    /**
     * Launch File Explorer
     * @param {object} params - Launch parameters
     */
    launch(params = {}) {
        const startPath = params.path || '/';
        this.currentPath = startPath;

        // Create window
        this.windowId = WindowManager.createWindow({
            title: 'File Explorer',
            icon: '📁',
            width: 800,
            height: 600,
            content: this.createContent(),
            onClose: () => {
                this.onClose();
            }
        });

        // Setup event listeners
        this.setupEventListeners();

        // Load initial directory
        this.loadDirectory(this.currentPath);
    },

    /**
     * Create file explorer content
     * @returns {string} - HTML content
     */
    createContent() {
        return `
            <div class="explorer-container">
                <div class="explorer-toolbar">
                    <button class="btn-explorer" id="explorer-back" title="Back">◀</button>
                    <button class="btn-explorer" id="explorer-forward" title="Forward">▶</button>
                    <button class="btn-explorer" id="explorer-up" title="Up">⬆</button>
                    <div class="explorer-path-bar">
                        <input type="text" id="explorer-path" class="explorer-path-input" readonly>
                    </div>
                    <button class="btn-explorer" id="explorer-refresh" title="Refresh">🔄</button>
                </div>
                
                <div class="explorer-actions">
                    <button class="btn-explorer-action" id="explorer-new-folder">📁 New Folder</button>
                    <button class="btn-explorer-action" id="explorer-new-file">📄 New File</button>
                    <button class="btn-explorer-action" id="explorer-delete" disabled>🗑️ Delete</button>
                </div>

                <div class="explorer-content">
                    <div class="explorer-sidebar">
                        <div class="sidebar-section">
                            <div class="sidebar-title">Quick Access</div>
                            <div class="sidebar-item" data-path="/">
                                <span class="sidebar-icon">💻</span>
                                <span class="sidebar-label">Root</span>
                            </div>
                            <div class="sidebar-item" data-path="/home">
                                <span class="sidebar-icon">🏠</span>
                                <span class="sidebar-label">Home</span>
                            </div>
                            <div class="sidebar-item" data-path="/Documents">
                                <span class="sidebar-icon">📄</span>
                                <span class="sidebar-label">Documents</span>
                            </div>
                            <div class="sidebar-item" data-path="/Downloads">
                                <span class="sidebar-icon">📥</span>
                                <span class="sidebar-label">Downloads</span>
                            </div>
                        </div>
                    </div>

                    <div class="explorer-main">
                        <div class="explorer-items" id="explorer-items">
                            <!-- Items will be loaded here -->
                        </div>
                    </div>
                </div>

                <div class="explorer-statusbar">
                    <span id="explorer-status">Ready</span>
                </div>
            </div>
        `;
    },

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Navigation buttons
        document.getElementById('explorer-back')?.addEventListener('click', () => {
            // TODO: Implement history navigation
        });

        document.getElementById('explorer-forward')?.addEventListener('click', () => {
            // TODO: Implement history navigation
        });

        document.getElementById('explorer-up')?.addEventListener('click', () => {
            this.navigateUp();
        });

        document.getElementById('explorer-refresh')?.addEventListener('click', () => {
            this.loadDirectory(this.currentPath);
        });

        // Action buttons
        document.getElementById('explorer-new-folder')?.addEventListener('click', () => {
            this.createNewFolder();
        });

        document.getElementById('explorer-new-file')?.addEventListener('click', () => {
            this.createNewFile();
        });

        document.getElementById('explorer-delete')?.addEventListener('click', () => {
            this.deleteSelected();
        });

        // Sidebar items
        document.querySelectorAll('.sidebar-item').forEach(item => {
            item.addEventListener('click', () => {
                const path = item.dataset.path;
                this.loadDirectory(path);
            });
        });
    },

    /**
     * Load directory contents
     * @param {string} path - Directory path
     */
    loadDirectory(path) {
        let items = [];

        if (path === '/' || path === '') {
            // Root directory - show all folders
            const folders = FileSystem.listFolders();
            items = folders.map(folderPath => {
                const folder = FileSystem.getFolder(folderPath);
                return {
                    name: folder.name,
                    type: 'directory',
                    icon: folder.icon || '📁'
                };
            });
        } else {
            // Specific folder - show files
            const files = FileSystem.listFiles(path);

            // Filter portfolios based on current theme
            if (path === '/My Portfolio') {
                const currentTheme = ThemeEngine.getCurrentThemeId();
                items = files.filter(file => {
                    // Only show portfolio that matches current theme
                    if (file.type === 'portfolio') {
                        return file.theme === currentTheme;
                    }
                    return true;
                }).map(file => ({
                    name: file.name,
                    type: file.type || 'file',
                    icon: file.icon || '📄',
                    url: file.url || null,
                    appId: file.appId || null
                }));
            } else {
                items = files.map(file => ({
                    name: file.name,
                    type: file.type || 'file',
                    icon: file.icon || '📄',
                    url: file.url || null,
                    appId: file.appId || null
                }));
            }
        }

        this.currentPath = path;
        this.selectedItem = null;

        // Update path bar
        const pathInput = document.getElementById('explorer-path');
        if (pathInput) {
            pathInput.value = path || '/';
        }

        // Render items
        this.renderItems(items);

        // Update status
        this.setStatus(`${items.length} items`);

        // Update delete button
        this.updateDeleteButton();
    },

    /**
     * Render directory items
     * @param {array} items - Directory items
     */
    renderItems(items) {
        const container = document.getElementById('explorer-items');
        if (!container) return;

        container.innerHTML = '';

        // Sort: directories first, then files
        items.sort((a, b) => {
            if (a.type === b.type) {
                return a.name.localeCompare(b.name);
            }
            return a.type === 'directory' ? -1 : 1;
        });

        items.forEach(item => {
            const itemElement = this.createItemElement(item);
            container.appendChild(itemElement);
        });
    },

    /**
     * Create item element
     * @param {object} item - Item data
     * @returns {HTMLElement} - Item element
     */
    createItemElement(item) {
        const div = document.createElement('div');
        div.className = 'explorer-item';
        div.dataset.name = item.name;
        div.dataset.type = item.type;
        if (item.url) {
            div.dataset.url = item.url;
        }

        const icon = item.icon || (item.type === 'directory' ? '📁' : '📄');

        div.innerHTML = `
            <div class="item-icon">${icon}</div>
            <div class="item-name">${item.name}</div>
        `;

        // Click handler
        div.addEventListener('click', () => {
            this.selectItem(div);
        });

        // Double-click handler
        div.addEventListener('dblclick', () => {
            if (item.type === 'directory') {
                const newPath = this.currentPath === '/' || this.currentPath === ''
                    ? `/${item.name}`
                    : `${this.currentPath}/${item.name}`;
                this.loadDirectory(newPath);
            } else {
                this.openFile(item);
            }
        });

        return div;
    },

    /**
     * Select item
     * @param {HTMLElement} itemElement - Item element
     */
    selectItem(itemElement) {
        // Deselect all
        document.querySelectorAll('.explorer-item').forEach(el => {
            el.classList.remove('selected');
        });

        // Select this item
        itemElement.classList.add('selected');
        this.selectedItem = {
            name: itemElement.dataset.name,
            type: itemElement.dataset.type
        };

        // Update delete button
        this.updateDeleteButton();
    },

    /**
     * Navigate up one directory
     */
    navigateUp() {
        if (this.currentPath === '/') return;

        const parts = this.currentPath.split('/').filter(p => p);
        parts.pop();
        const newPath = parts.length > 0 ? '/' + parts.join('/') : '/';
        this.loadDirectory(newPath);
    },

    /**
     * Create new folder
     */
    createNewFolder() {
        const name = prompt('Enter folder name:');
        if (!name) return;

        const path = this.currentPath === '/'
            ? `/${name}`
            : `${this.currentPath}/${name}`;

        if (FileSystem.createDirectory(path)) {
            this.loadDirectory(this.currentPath);
            this.setStatus(`Created folder: ${name}`);
        } else {
            alert('Failed to create folder');
        }
    },

    /**
     * Create new file
     */
    createNewFile() {
        const name = prompt('Enter file name:');
        if (!name) return;

        const path = this.currentPath === '/'
            ? `/${name}`
            : `${this.currentPath}/${name}`;

        if (FileSystem.writeFile(path, '')) {
            this.loadDirectory(this.currentPath);
            this.setStatus(`Created file: ${name}`);

            // Publish event for achievement
            EventBus.publish('file.created', { fileName: name, path: path });
        } else {
            alert('Failed to create file');
        }
    },

    /**
     * Delete selected item
     */
    deleteSelected() {
        if (!this.selectedItem) return;

        if (!confirm(`Delete ${this.selectedItem.name}?`)) return;

        const path = this.currentPath === '/'
            ? `/${this.selectedItem.name}`
            : `${this.currentPath}/${this.selectedItem.name}`;

        if (FileSystem.deleteFile(path)) {
            this.loadDirectory(this.currentPath);
            this.setStatus(`Deleted: ${this.selectedItem.name}`);
        } else {
            alert('Failed to delete item');
        }
    },

    /**
     * Open file
     * @param {object|string} fileData - File object or file name
     */
    openFile(fileData) {
        // Handle both object and string input
        const fileName = typeof fileData === 'string' ? fileData : fileData.name;
        const fileUrl = typeof fileData === 'object' ? fileData.url : null;
        const fileType = typeof fileData === 'object' ? fileData.type : null;

        // Handle portfolio files
        if (fileType === 'portfolio' && fileUrl) {
            if (typeof AppRegistry !== 'undefined') {
                AppRegistry.launch('browser', { url: fileUrl });
                this.setStatus(`Opening ${fileName}...`);
            }
            return;
        }

        // Handle game files
        if (fileType === 'game') {
            const appId = typeof fileData === 'object' ? fileData.appId : null;
            if (appId && typeof AppRegistry !== 'undefined') {
                AppRegistry.launch(appId);
                this.setStatus(`Launching ${fileName}...`);
            } else {
                console.error('[FileExplorer] Game file missing appId:', fileData);
                this.setStatus(`Error: Cannot launch ${fileName}`);
            }
            return;
        }

        // Handle project files
        if (fileType === 'project') {
            const path = this.currentPath === '/' || this.currentPath === ''
                ? `/${fileName}`
                : `${this.currentPath}/${fileName}`;
            const file = FileSystem.getFile(path);
            if (file && file.link) {
                if (typeof AppRegistry !== 'undefined') {
                    AppRegistry.launch('browser', { url: file.link });
                    this.setStatus(`Opening ${fileName}...`);
                }
            }
            return;
        }

        // Handle regular files
        const path = this.currentPath === '/' || this.currentPath === ''
            ? `/${fileName}`
            : `${this.currentPath}/${fileName}`;

        const file = FileSystem.getFile(path);

        if (file) {
            // Open in Notepad or appropriate app
            if (typeof Notepad !== 'undefined') {
                Notepad.launch({
                    fileName: fileName,
                    content: file.content || file.description || ''
                });
            }
        }
    },

    /**
     * Update delete button state
     */
    updateDeleteButton() {
        const deleteBtn = document.getElementById('explorer-delete');
        if (deleteBtn) {
            deleteBtn.disabled = !this.selectedItem;
        }
    },

    /**
     * Set status message
     * @param {string} message - Status message
     */
    setStatus(message) {
        const status = document.getElementById('explorer-status');
        if (status) {
            status.textContent = message;
        }
    },

    /**
     * Handle window close
     */
    onClose() {
        this.windowId = null;
        this.currentPath = '/';
        this.selectedItem = null;
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FileExplorer;
}
