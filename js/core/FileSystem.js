/**
 * FileSystem.js - Virtual File System
 * 
 * Formalizes the fake file system beyond just projects.json
 * Provides a reusable API for file/folder operations
 * Makes File Explorer feel legitimate
 * 
 * Usage:
 *   await FileSystem.init();
 *   const folder = FileSystem.getFolder('/My Projects');
 *   const file = FileSystem.getFile('/My Projects/PressFlow');
 *   const results = FileSystem.search('website');
 */

const FileSystem = {
    // File system structure
    root: null,

    // Flat index for quick lookups
    fileIndex: {},
    folderIndex: {},

    // Data loaded status
    isLoaded: false,

    // Portfolio configuration
    portfolioConfig: null,

    /**
     * Initialize the file system
     * Uses inline ProjectsData to avoid CORS issues with file:// protocol
     */
    async init() {
        try {
            // Use inline ProjectsData instead of fetch to avoid CORS issues
            if (typeof ProjectsData !== 'undefined') {
                this.root = ProjectsData;
                console.log('[FileSystem] Loaded projects from inline data');
            } else {
                console.warn('[FileSystem] ProjectsData not found, trying fetch...');
                // Fallback to fetch for development/server environments
                const projectsResponse = await fetch('data/projects.json');
                const projectsData = await projectsResponse.json();
                this.root = projectsData;
            }

            this.buildIndexes();

            // Load portfolio-config.json (optional)
            try {
                const portfolioResponse = await fetch('data/portfolio-config.json');
                this.portfolioConfig = await portfolioResponse.json();
                console.log('[FileSystem] Portfolio config loaded');
            } catch (error) {
                console.warn('[FileSystem] Portfolio config not found, using defaults');
                this.portfolioConfig = null;
            }

            this.isLoaded = true;

            if (typeof EventBus !== 'undefined' && EventBus.publish) {
                EventBus.publish('filesystem.loaded', { root: this.root });
            }
            console.log('[FileSystem] Initialized successfully');

            return true;
        } catch (error) {
            console.error('[FileSystem] Error loading file system:', error);

            // Create default structure if loading fails
            this.createDefaultStructure();
            return false;
        }
    },

    /**
     * Build indexes for fast lookups
     */
    buildIndexes() {
        this.fileIndex = {};
        this.folderIndex = {};

        if (!this.root || !this.root.folders) return;

        this.root.folders.forEach(folder => {
            const folderPath = '/' + folder.name;
            this.folderIndex[folderPath] = folder;

            if (folder.files) {
                folder.files.forEach(file => {
                    const filePath = folderPath + '/' + file.name;
                    this.fileIndex[filePath] = file;
                });
            }
        });
    },

    /**
     * Create default file structure
     */
    createDefaultStructure() {
        this.root = {
            folders: [
                {
                    name: 'My Projects',
                    icon: '📁',
                    files: [
                        {
                            name: 'Welcome to KairoOS',
                            type: 'readme',
                            icon: '📄',
                            description: 'Welcome to my interactive portfolio!',
                            content: 'This is a browser-based operating system portfolio. Explore the apps and games!'
                        }
                    ]
                },
                {
                    name: 'Documents',
                    icon: '📁',
                    files: []
                }
            ]
        };

        this.buildIndexes();
        this.isLoaded = true;
    },

    /**
     * Get folder by path
     * @param {string} path - Folder path (e.g., '/My Projects')
     * @returns {object|null} - Folder object or null
     */
    getFolder(path) {
        return this.folderIndex[path] || null;
    },

    /**
     * Get file by path
     * @param {string} path - File path (e.g., '/My Projects/Project Name')
     * @returns {object|null} - File object or null
     */
    getFile(path) {
        return this.fileIndex[path] || null;
    },

    /**
     * List all files in a folder
     * @param {string} folderPath - Folder path
     * @returns {array} - Array of files
     */
    listFiles(folderPath) {
        const folder = this.getFolder(folderPath);
        return folder ? (folder.files || []) : [];
    },

    /**
     * List all folders
     * @returns {array} - Array of folder names
     */
    listFolders() {
        return Object.keys(this.folderIndex);
    },

    /**
     * Search for files by query
     * @param {string} query - Search query
     * @returns {array} - Array of matching files
     */
    search(query) {
        const results = [];
        const lowerQuery = query.toLowerCase();

        Object.keys(this.fileIndex).forEach(path => {
            const file = this.fileIndex[path];

            // Search in name, description, and technologies
            const searchableText = [
                file.name,
                file.description || '',
                file.type || '',
                (file.technologies || []).join(' ')
            ].join(' ').toLowerCase();

            if (searchableText.includes(lowerQuery)) {
                results.push({
                    path: path,
                    file: file
                });
            }
        });

        return results;
    },

    /**
     * Get file count
     * @returns {number} - Total number of files
     */
    getFileCount() {
        return Object.keys(this.fileIndex).length;
    },

    /**
     * Get folder count
     * @returns {number} - Total number of folders
     */
    getFolderCount() {
        return Object.keys(this.folderIndex).length;
    },

    /**
     * Get all files
     * @returns {array} - Array of all files with paths
     */
    getAllFiles() {
        return Object.keys(this.fileIndex).map(path => ({
            path: path,
            file: this.fileIndex[path]
        }));
    },

    /**
     * Get file system structure (for debug panel)
     * @returns {object} - File system structure
     */
    getStructure() {
        return {
            root: this.root,
            fileCount: this.getFileCount(),
            folderCount: this.getFolderCount(),
            folders: this.listFolders()
        };
    },

    /**
     * Get file by type
     * @param {string} type - File type (project, readme, etc.)
     * @returns {array} - Array of files of that type
     */
    getFilesByType(type) {
        return Object.keys(this.fileIndex)
            .map(path => this.fileIndex[path])
            .filter(file => file.type === type);
    },

    /**
     * Add a new file (for future extensibility)
     * @param {string} folderPath - Folder path
     * @param {object} file - File object
     * @returns {boolean} - Success status
     */
    addFile(folderPath, file) {
        const folder = this.getFolder(folderPath);

        if (!folder) {
            console.error(`[FileSystem] Folder not found: ${folderPath}`);
            return false;
        }

        if (!folder.files) {
            folder.files = [];
        }

        folder.files.push(file);

        // Update index
        const filePath = folderPath + '/' + file.name;
        this.fileIndex[filePath] = file;

        if (typeof EventBus !== 'undefined' && EventBus.publish) {
            EventBus.publish('filesystem.file.added', { path: filePath, file });
        }

        return true;
    },

    /**
     * Create a new folder (for future extensibility)
     * @param {string} folderName - Folder name
     * @returns {boolean} - Success status
     */
    createFolder(folderName) {
        const folderPath = '/' + folderName;

        if (this.folderIndex[folderPath]) {
            console.error(`[FileSystem] Folder already exists: ${folderPath}`);
            return false;
        }

        const newFolder = {
            name: folderName,
            icon: '📁',
            files: []
        };

        this.root.folders.push(newFolder);
        this.folderIndex[folderPath] = newFolder;

        if (typeof EventBus !== 'undefined' && EventBus.publish) {
            EventBus.publish('filesystem.folder.created', { path: folderPath });
        }

        return true;
    },

    /**
     * Get portfolio URL for current OS version
     * @param {string} osVersion - OS version (xp, win7, win10, win11)
     * @returns {string|null} - Portfolio URL or null
     */
    getPortfolioUrl(osVersion) {
        if (!this.portfolioConfig || !this.portfolioConfig.portfolios) {
            console.warn('[FileSystem] Portfolio config not loaded');
            return null;
        }

        const portfolio = this.portfolioConfig.portfolios[osVersion];
        return portfolio ? portfolio.url : null;
    },

    /**
     * Get all portfolios
     * @returns {object|null} - All portfolios or null
     */
    getAllPortfolios() {
        return this.portfolioConfig ? this.portfolioConfig.portfolios : null;
    },

    /**
     * Get portfolio by OS version
     * @param {string} osVersion - OS version
     * @returns {object|null} - Portfolio object or null
     */
    getPortfolio(osVersion) {
        if (!this.portfolioConfig || !this.portfolioConfig.portfolios) {
            return null;
        }

        return this.portfolioConfig.portfolios[osVersion] || null;
    },

    /**
     * Open project in browser
     * @param {object} project - Project object
     * @returns {boolean} - Success status
     */
    openProject(project) {
        if (!project || !project.link) {
            console.error('[FileSystem] Invalid project or missing link');
            return false;
        }

        // Launch browser with project URL
        if (typeof AppRegistry !== 'undefined') {
            AppRegistry.launch('browser', { url: project.link });
            return true;
        }

        return false;
    },

    /**
     * Open portfolio for current OS version
     * @returns {boolean} - Success status
     */
    openPortfolio() {
        // Get current OS version from ThemeEngine
        const currentTheme = typeof ThemeEngine !== 'undefined'
            ? ThemeEngine.getCurrentThemeId()
            : 'xp';

        const portfolioUrl = this.getPortfolioUrl(currentTheme);

        if (!portfolioUrl) {
            console.error('[FileSystem] Portfolio URL not found for:', currentTheme);
            return false;
        }

        // Launch browser with portfolio URL
        if (typeof AppRegistry !== 'undefined') {
            AppRegistry.launch('browser', { url: portfolioUrl });
            return true;
        }

        return false;
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FileSystem;
}
