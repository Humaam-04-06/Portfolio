/**
 * Terminal.js - Terminal Application
 * 
 * Fake terminal with command-line interface
 * Supports basic commands and filesystem operations
 * 
 * Usage:
 *   Terminal.launch();
 */

const Terminal = {
    windowId: null,
    currentPath: '/home',
    commandHistory: [],
    historyIndex: -1,

    // Available commands
    commands: {
        help: {
            description: 'Show available commands',
            execute: function () {
                let output = 'Available commands:\n';
                const cmds = Object.keys(Terminal.commands).sort();
                cmds.forEach(cmd => {
                    output += `${cmd.padEnd(12)} - ${Terminal.commands[cmd].description}\n`;
                });
                return output;
            }
        },
        clear: {
            description: 'Clear the terminal screen',
            execute: function () {
                const output = document.getElementById('terminal-output');
                if (output) output.innerHTML = '';
                return null;
            }
        },
        ls: {
            description: 'List files and directories',
            execute: function (args) {
                const path = args[0] || Terminal.currentPath;
                // Since FileSystem is virtual, we can mock listing specific internal paths
                // Or try to hook into real FileSystem if implemented
                let items = [];

                if (path === '/' || path === '/home') {
                    items = [
                        { name: 'Documents', type: 'directory' },
                        { name: 'Downloads', type: 'directory' },
                        { name: 'Desktop', type: 'directory' },
                        { name: 'readme.txt', type: 'file' }
                    ];
                } else if (path.includes('Desktop')) {
                    items = [
                        { name: 'My Resume', type: 'link' },
                        { name: 'Contact Me', type: 'link' },
                        { name: 'AI Assistant', type: 'link' }
                    ];
                } else {
                    // Try actual FileSystem if available
                    if (typeof FileSystem !== 'undefined' && FileSystem.listDirectory) {
                        const fsItems = FileSystem.listDirectory(path);
                        if (fsItems) items = fsItems;
                        else return `ls: cannot access '${path}': No such directory`;
                    } else {
                        return `ls: cannot access '${path}': No such directory`;
                    }
                }

                let output = '';
                items.forEach(item => {
                    const icon = item.type === 'directory' ? '📁' : (item.type === 'link' ? '🔗' : '📄');
                    output += `<div style="display:inline-block; width: 120px;">${icon} ${item.name}</div>`;
                });
                return `<div style="display:flex; flex-wrap:wrap; gap:10px;">${output}</div>`;
            }
        },
        open: {
            description: 'Open an application (e.g., open chatbot)',
            execute: function (args) {
                if (!args[0]) return 'open: missing application name';
                const appName = args[0].toLowerCase();

                const appMap = {
                    'chatbot': 'chatbot',
                    'ai': 'chatbot',
                    'assistant': 'chatbot',
                    'contact': 'contact',
                    'resume': 'resume',
                    'notepad': 'notepad',
                    'calculator': 'calculator',
                    'paint': 'paint',
                    'browser': 'browser',
                    'settings': 'settings',
                    'terminal': 'terminal',
                    'minesweeper': 'minesweeper',
                    'snake': 'snake',
                    'tictactoe': 'tictactoe',
                    'memory': 'memory',
                    'explorer': 'explorer'
                };

                const appId = appMap[appName];
                if (appId) {
                    if (typeof AppRegistry !== 'undefined') {
                        AppRegistry.launch(appId);
                        return `Launching ${appName}...`;
                    }
                    return 'Error: AppRegistry not found';
                } else {
                    return `open: application '${appName}' not found`;
                }
            }
        },
        cd: {
            description: 'Change directory (mock)',
            execute: function (args) {
                const path = args[0] || '/home';
                Terminal.currentPath = path;
                return null;
            }
        },
        pwd: {
            description: 'Print working directory',
            execute: function () {
                return Terminal.currentPath;
            }
        },
        whoami: {
            description: 'Print current user',
            execute: function () {
                return 'visitor';
            }
        },
        date: {
            description: 'Display current date and time',
            execute: function () {
                return new Date().toString();
            }
        },
        echo: {
            description: 'Display a line of text',
            execute: function (args) {
                return args.join(' ');
            }
        },
        neofetch: {
            description: 'Display system info',
            execute: function () {
                const osInfo = (typeof OSCore !== 'undefined' && OSCore.getInfo) ? OSCore.getInfo() : { name: 'KairoOS', version: '1.0' };
                return `
    <span style="color:var(--color-primary)">██╗  ██╗</span> KairoOS
    <span style="color:var(--color-primary)">██║ ██╔╝</span> ----------------
    <span style="color:var(--color-primary)">█████╔╝</span>  OS: ${osInfo.name} ${osInfo.version}
    <span style="color:var(--color-primary)">██╔═██╗</span>  Theme: ${osInfo.theme || 'Default'}
    <span style="color:var(--color-primary)">██║  ██╗</span>  Uptime: ${Math.floor((osInfo.uptime || 0) / 1000)}s
    <span style="color:var(--color-primary)">╚═╝  ╚═╝</span>  Resolution: ${window.innerWidth}x${window.innerHeight}
                `.trim().replace(/\n/g, '<br>');
            }
        }
    },

    /**
     * Launch Terminal
     */
    launch() {
        // Create window
        this.windowId = WindowManager.createWindow({
            title: 'Terminal',
            icon: '💻',
            width: 700,
            height: 500,
            content: this.createContent(),
            onClose: () => {
                this.onClose();
            }
        });

        // Setup event listeners
        this.setupEventListeners();

        // Show welcome message
        this.printWelcome();
    },

    /**
     * Create terminal content
     * @returns {string} - HTML content
     */
    createContent() {
        return `
            <div class="terminal-container">
                <div class="terminal-output" id="terminal-output"></div>
                <div class="terminal-input-line">
                    <span class="terminal-prompt" id="terminal-prompt">user@kairos:~$</span>
                    <input type="text" class="terminal-input" id="terminal-input" autocomplete="off" spellcheck="false">
                </div>
            </div>
        `;
    },

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        const input = document.getElementById('terminal-input');

        if (!input) return;

        // Focus input on window click
        const windowElement = document.getElementById(this.windowId);
        if (windowElement) {
            windowElement.addEventListener('click', () => {
                input.focus();
            });
        }

        // Auto-focus input
        setTimeout(() => input.focus(), 100);

        // Handle command submission
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                const command = input.value.trim();
                if (command) {
                    this.executeCommand(command);
                    this.commandHistory.push(command);
                    this.historyIndex = this.commandHistory.length;
                }
                input.value = '';
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                if (this.historyIndex > 0) {
                    this.historyIndex--;
                    input.value = this.commandHistory[this.historyIndex];
                }
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                if (this.historyIndex < this.commandHistory.length - 1) {
                    this.historyIndex++;
                    input.value = this.commandHistory[this.historyIndex];
                } else {
                    this.historyIndex = this.commandHistory.length;
                    input.value = '';
                }
            } else if (e.key === 'Tab') {
                e.preventDefault();
                // TODO: Add tab completion
            }
        });
    },

    /**
     * Print welcome message
     */
    printWelcome() {
        const output = document.getElementById('terminal-output');
        if (!output) return;

        const welcome = `
Welcome to KairoOS Terminal!
Type 'help' for available commands.

        `.trim();

        this.printOutput(welcome, 'system');
    },

    /**
     * Execute command
     * @param {string} commandLine - Command line input
     */
    executeCommand(commandLine) {
        // Print command
        this.printOutput(`${this.getPrompt()} ${commandLine}`, 'command');

        // Parse command
        const parts = commandLine.trim().split(/\s+/);
        const cmd = parts[0].toLowerCase();
        const args = parts.slice(1);

        // Execute command
        if (this.commands[cmd]) {
            const result = this.commands[cmd].execute(args);
            if (result !== null) {
                this.printOutput(result, 'output');
            }
        } else {
            this.printOutput(`${cmd}: command not found`, 'error');
        }

        // Update prompt
        this.updatePrompt();
    },

    /**
     * Print output to terminal
     * @param {string} text - Text to print
     * @param {string} type - Output type (command, output, error, system)
     */
    printOutput(text, type = 'output') {
        const output = document.getElementById('terminal-output');
        if (!output) return;

        const line = document.createElement('div');
        line.className = `terminal-line terminal-${type}`;
        line.innerHTML = text; // Allow HTML output
        output.appendChild(line);

        // Auto-scroll to bottom
        output.scrollTop = output.scrollHeight;
    },

    /**
     * Get current prompt
     * @returns {string} - Prompt string
     */
    getPrompt() {
        const shortPath = this.currentPath === '/home' ? '~' : this.currentPath;
        return `user@kairos:${shortPath}$`;
    },

    /**
     * Update prompt display
     */
    updatePrompt() {
        const prompt = document.getElementById('terminal-prompt');
        if (prompt) {
            prompt.textContent = this.getPrompt();
        }
    },

    /**
     * Handle window close
     */
    onClose() {
        this.windowId = null;
        this.currentPath = '/home';
        this.commandHistory = [];
        this.historyIndex = -1;
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Terminal;
}
