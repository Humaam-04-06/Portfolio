/**
 * Notepad.js - Text Editor Application
 * 
 * Simple text editor with file operations
 * 
 * Usage:
 *   Notepad.launch();
 */

const Notepad = {
    windowId: null,

    /**
     * Launch Notepad
     * @param {object} params - Launch parameters
     */
    launch(params = {}) {
        const fileName = params.fileName || 'Untitled.txt';
        const content = params.content || '';

        // Create window
        this.windowId = WindowManager.createWindow({
            title: `Notepad - ${fileName}`,
            icon: '📝',
            width: 600,
            height: 400,
            content: this.createContent(content, fileName),
            onClose: () => {
                this.onClose();
            }
        });

        // Setup event listeners
        this.setupEventListeners();
    },

    /**
     * Create notepad content
     * @param {string} content - Initial content
     * @param {string} fileName - File name
     * @returns {string} - HTML content
     */
    createContent(content, fileName) {
        return `
            <div class="notepad-container">
                <div class="notepad-toolbar">
                    <button class="btn-notepad" id="notepad-new" title="New">📄 New</button>
                    <button class="btn-notepad" id="notepad-open" title="Open">📂 Open</button>
                    <button class="btn-notepad" id="notepad-save" title="Save">💾 Save</button>
                    <span class="toolbar-separator">|</span>
                    <button class="btn-notepad" id="notepad-clear" title="Clear">🗑️ Clear</button>
                    <span class="toolbar-separator">|</span>
                    <span class="notepad-info" id="notepad-info">Characters: 0</span>
                </div>
                <textarea 
                    class="notepad-textarea" 
                    id="notepad-textarea"
                    placeholder="Start typing..."
                    data-filename="${fileName}"
                >${content}</textarea>
            </div>
        `;
    },

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        const textarea = document.getElementById('notepad-textarea');
        const info = document.getElementById('notepad-info');

        // Update character count
        textarea.addEventListener('input', () => {
            const charCount = textarea.value.length;
            const lineCount = textarea.value.split('\n').length;
            info.textContent = `Characters: ${charCount} | Lines: ${lineCount}`;
        });

        // New file
        document.getElementById('notepad-new').addEventListener('click', () => {
            if (textarea.value && !confirm('Discard current content?')) return;
            textarea.value = '';
            textarea.dataset.filename = 'Untitled.txt';
            WindowManager.setWindowTitle(this.windowId, 'Notepad - Untitled.txt');
        });

        // Open file
        document.getElementById('notepad-open').addEventListener('click', () => {
            this.openFile();
        });

        // Save file
        document.getElementById('notepad-save').addEventListener('click', () => {
            this.saveFile();
        });

        // Clear
        document.getElementById('notepad-clear').addEventListener('click', () => {
            if (confirm('Clear all content?')) {
                textarea.value = '';
            }
        });

        // Trigger initial count
        textarea.dispatchEvent(new Event('input'));
    },

    /**
     * Open file from virtual filesystem
     */
    openFile() {
        const textarea = document.getElementById('notepad-textarea');
        const fileName = prompt('Enter file name to open:', 'document.txt');

        if (!fileName) return;

        const file = FileSystem.readFile(`/Documents/${fileName}`);

        if (file) {
            textarea.value = file.content;
            textarea.dataset.filename = fileName;
            WindowManager.setWindowTitle(this.windowId, `Notepad - ${fileName}`);
        } else {
            alert(`File not found: ${fileName}`);
        }
    },

    /**
     * Save file to virtual filesystem
     */
    saveFile() {
        const textarea = document.getElementById('notepad-textarea');
        let fileName = textarea.dataset.filename;

        if (fileName === 'Untitled.txt') {
            fileName = prompt('Enter file name:', 'document.txt');
            if (!fileName) return;
        }

        const success = FileSystem.writeFile(`/Documents/${fileName}`, textarea.value);

        if (success) {
            textarea.dataset.filename = fileName;
            WindowManager.setWindowTitle(this.windowId, `Notepad - ${fileName}`);

            // Show success message
            alert(`File saved: ${fileName}`);

            // Publish file created event
            EventBus.publish('file.created', {
                fileName: fileName,
                path: `/Documents/${fileName}`
            });
        } else {
            alert('Failed to save file');
        }
    },

    /**
     * Handle window close
     */
    onClose() {
        const textarea = document.getElementById('notepad-textarea');
        if (textarea && textarea.value) {
            // Could add "save before close" prompt here
        }
        this.windowId = null;
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Notepad;
}
