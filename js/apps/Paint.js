/**
 * Paint.js - Paint Application
 * 
 * Simple drawing application with canvas
 * 
 * Usage:
 *   Paint.launch();
 */

const Paint = {
    windowId: null,
    canvas: null,
    ctx: null,
    isDrawing: false,
    currentTool: 'pencil',
    currentColor: '#000000',
    brushSize: 3,
    lastX: 0,
    lastY: 0,

    /**
     * Launch Paint
     */
    launch() {
        // Create window
        this.windowId = WindowManager.createWindow({
            title: 'Paint',
            icon: '🎨',
            width: 800,
            height: 600,
            content: this.createContent(),
            onClose: () => {
                this.onClose();
            }
        });

        // Setup canvas and event listeners
        setTimeout(() => {
            this.setupCanvas();
            this.setupEventListeners();
        }, 100);
    },

    /**
     * Create paint content
     * @returns {string} - HTML content
     */
    createContent() {
        return `
            <div class="paint-container">
                <div class="paint-toolbar">
                    <div class="paint-tools">
                        <button class="btn-tool active" data-tool="pencil" title="Pencil">✏️</button>
                        <button class="btn-tool" data-tool="eraser" title="Eraser">🧹</button>
                        <button class="btn-tool" data-tool="fill" title="Fill">🪣</button>
                        <span class="toolbar-separator">|</span>
                        <button class="btn-tool" id="paint-clear" title="Clear Canvas">🗑️</button>
                        <button class="btn-tool" id="paint-save" title="Save">💾</button>
                    </div>
                    
                    <div class="paint-options">
                        <label class="paint-label">
                            Color:
                            <input type="color" id="paint-color" value="#000000">
                        </label>
                        <label class="paint-label">
                            Size:
                            <input type="range" id="paint-size" min="1" max="20" value="3">
                            <span id="paint-size-value">3</span>
                        </label>
                    </div>
                </div>
                
                <div class="paint-canvas-container">
                    <canvas id="paint-canvas" width="760" height="500"></canvas>
                </div>
            </div>
        `;
    },

    /**
     * Setup canvas
     */
    setupCanvas() {
        this.canvas = document.getElementById('paint-canvas');
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d');

        // Set white background
        this.ctx.fillStyle = 'white';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Set initial drawing settings
        this.ctx.strokeStyle = this.currentColor;
        this.ctx.lineWidth = this.brushSize;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
    },

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Tool buttons
        document.querySelectorAll('.btn-tool[data-tool]').forEach(btn => {
            btn.addEventListener('click', () => {
                this.selectTool(btn.dataset.tool);

                // Update active state
                document.querySelectorAll('.btn-tool[data-tool]').forEach(b => {
                    b.classList.remove('active');
                });
                btn.classList.add('active');
            });
        });

        // Clear button
        document.getElementById('paint-clear')?.addEventListener('click', () => {
            if (confirm('Clear the canvas?')) {
                this.clearCanvas();
            }
        });

        // Save button
        document.getElementById('paint-save')?.addEventListener('click', () => {
            this.saveImage();
        });

        // Color picker
        const colorInput = document.getElementById('paint-color');
        if (colorInput) {
            colorInput.addEventListener('change', (e) => {
                this.currentColor = e.target.value;
                if (this.currentTool !== 'eraser') {
                    this.ctx.strokeStyle = this.currentColor;
                }
            });
        }

        // Brush size
        const sizeInput = document.getElementById('paint-size');
        const sizeValue = document.getElementById('paint-size-value');
        if (sizeInput) {
            sizeInput.addEventListener('input', (e) => {
                this.brushSize = parseInt(e.target.value);
                this.ctx.lineWidth = this.brushSize;
                if (sizeValue) {
                    sizeValue.textContent = this.brushSize;
                }
            });
        }

        // Canvas drawing events
        if (this.canvas) {
            this.canvas.addEventListener('mousedown', (e) => this.startDrawing(e));
            this.canvas.addEventListener('mousemove', (e) => this.draw(e));
            this.canvas.addEventListener('mouseup', () => this.stopDrawing());
            this.canvas.addEventListener('mouseout', () => this.stopDrawing());

            // Touch support
            this.canvas.addEventListener('touchstart', (e) => {
                e.preventDefault();
                const touch = e.touches[0];
                const mouseEvent = new MouseEvent('mousedown', {
                    clientX: touch.clientX,
                    clientY: touch.clientY
                });
                this.canvas.dispatchEvent(mouseEvent);
            });

            this.canvas.addEventListener('touchmove', (e) => {
                e.preventDefault();
                const touch = e.touches[0];
                const mouseEvent = new MouseEvent('mousemove', {
                    clientX: touch.clientX,
                    clientY: touch.clientY
                });
                this.canvas.dispatchEvent(mouseEvent);
            });

            this.canvas.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.stopDrawing();
            });
        }
    },

    /**
     * Select tool
     * @param {string} tool - Tool name
     */
    selectTool(tool) {
        this.currentTool = tool;

        if (tool === 'eraser') {
            this.ctx.strokeStyle = 'white';
        } else {
            this.ctx.strokeStyle = this.currentColor;
        }
    },

    /**
     * Start drawing
     * @param {MouseEvent} e - Mouse event
     */
    startDrawing(e) {
        this.isDrawing = true;
        const rect = this.canvas.getBoundingClientRect();
        this.lastX = e.clientX - rect.left;
        this.lastY = e.clientY - rect.top;

        if (this.currentTool === 'fill') {
            this.fillCanvas();
            this.isDrawing = false;
        }
    },

    /**
     * Draw on canvas
     * @param {MouseEvent} e - Mouse event
     */
    draw(e) {
        if (!this.isDrawing) return;
        if (this.currentTool === 'fill') return;

        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        this.ctx.beginPath();
        this.ctx.moveTo(this.lastX, this.lastY);
        this.ctx.lineTo(x, y);
        this.ctx.stroke();

        this.lastX = x;
        this.lastY = y;
    },

    /**
     * Stop drawing
     */
    stopDrawing() {
        if (this.isDrawing) {
            this.isDrawing = false;

            // Publish achievement event
            EventBus.publish('achievement.unlock', {
                id: 'artist'
            });
        }
    },

    /**
     * Clear canvas
     */
    clearCanvas() {
        this.ctx.fillStyle = 'white';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.fillStyle = this.currentColor;
    },

    /**
     * Fill canvas with current color
     */
    fillCanvas() {
        this.ctx.fillStyle = this.currentColor;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    },

    /**
     * Save image
     */
    saveImage() {
        const dataURL = this.canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.download = `paint-${Date.now()}.png`;
        link.href = dataURL;
        link.click();
    },

    /**
     * Handle window close
     */
    onClose() {
        this.windowId = null;
        this.canvas = null;
        this.ctx = null;
        this.isDrawing = false;
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Paint;
}
