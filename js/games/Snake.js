/**
 * Snake.js - Snake Game
 * 
 * Classic snake game
 * 
 * Usage:
 *   Snake.launch();
 */

const Snake = {
    windowId: null,
    canvas: null,
    ctx: null,
    snake: [],
    food: {},
    direction: 'RIGHT',
    nextDirection: 'RIGHT',
    score: 0,
    highScore: 0,
    gameLoop: null,
    gridSize: 20,
    tileCount: 20,

    /**
     * Launch Snake
     */
    launch() {
        // Load high score
        this.highScore = StateManager.load('snake-high-score', 0);

        // Create window
        this.windowId = WindowManager.createWindow({
            title: 'Snake',
            icon: '🐍',
            width: 450,
            height: 550,
            resizable: false,
            content: this.createContent(),
            onClose: () => {
                this.onClose();
            }
        });

        // Setup canvas and start game
        setTimeout(() => {
            this.setupCanvas();
            this.setupEventListeners();
            this.startGame();
        }, 100);
    },

    /**
     * Create game content
     * @returns {string} - HTML content
     */
    createContent() {
        return `
            <div class="snake-container">
                <div class="game-header">
                    <div class="game-info">
                        <span>Score: <strong id="snake-score">0</strong></span>
                        <span>High Score: <strong id="snake-high-score">${this.highScore}</strong></span>
                    </div>
                    <div class="game-status" id="snake-status">Use Arrow Keys</div>
                </div>

                <div class="snake-canvas-container">
                    <canvas id="snake-canvas" width="400" height="400"></canvas>
                </div>

                <div class="game-controls">
                    <button class="btn-game" id="snake-restart">Restart</button>
                    <button class="btn-game" id="snake-pause">Pause</button>
                </div>
            </div>
        `;
    },

    /**
     * Setup canvas
     */
    setupCanvas() {
        this.canvas = document.getElementById('snake-canvas');
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d');
        this.tileCount = this.canvas.width / this.gridSize;
    },

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            if (!WindowManager.isWindowActive(this.windowId)) return;

            switch (e.key) {
                case 'ArrowUp':
                    if (this.direction !== 'DOWN') this.nextDirection = 'UP';
                    e.preventDefault();
                    break;
                case 'ArrowDown':
                    if (this.direction !== 'UP') this.nextDirection = 'DOWN';
                    e.preventDefault();
                    break;
                case 'ArrowLeft':
                    if (this.direction !== 'RIGHT') this.nextDirection = 'LEFT';
                    e.preventDefault();
                    break;
                case 'ArrowRight':
                    if (this.direction !== 'LEFT') this.nextDirection = 'RIGHT';
                    e.preventDefault();
                    break;
            }
        });

        // Restart button
        document.getElementById('snake-restart')?.addEventListener('click', () => {
            this.startGame();
        });

        // Pause button
        document.getElementById('snake-pause')?.addEventListener('click', () => {
            this.togglePause();
        });
    },

    /**
     * Start game
     */
    startGame() {
        // Initialize snake
        this.snake = [
            { x: 10, y: 10 },
            { x: 9, y: 10 },
            { x: 8, y: 10 }
        ];

        this.direction = 'RIGHT';
        this.nextDirection = 'RIGHT';
        this.score = 0;
        this.updateScore();

        // Place food
        this.placeFood();

        // Start game loop
        if (this.gameLoop) clearInterval(this.gameLoop);
        this.gameLoop = setInterval(() => this.update(), 100);

        this.updateStatus('Playing...');
    },

    /**
     * Update game state
     */
    update() {
        // Update direction
        this.direction = this.nextDirection;

        // Calculate new head position
        const head = { ...this.snake[0] };

        switch (this.direction) {
            case 'UP':
                head.y--;
                break;
            case 'DOWN':
                head.y++;
                break;
            case 'LEFT':
                head.x--;
                break;
            case 'RIGHT':
                head.x++;
                break;
        }

        // Check collision with walls
        if (head.x < 0 || head.x >= this.tileCount || head.y < 0 || head.y >= this.tileCount) {
            this.gameOver();
            return;
        }

        // Check collision with self
        if (this.snake.some(segment => segment.x === head.x && segment.y === head.y)) {
            this.gameOver();
            return;
        }

        // Add new head
        this.snake.unshift(head);

        // Check if food eaten
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score++;
            this.updateScore();
            this.placeFood();

            // Update high score
            if (this.score > this.highScore) {
                this.highScore = this.score;
                StateManager.save('snake-high-score', this.highScore);
                this.updateHighScore();
            }

            // Publish achievement
            if (this.score >= 10) {
                EventBus.publish('achievement.unlock', {
                    id: 'game-master'
                });
            }
        } else {
            // Remove tail
            this.snake.pop();
        }

        // Draw
        this.draw();
    },

    /**
     * Draw game
     */
    draw() {
        if (!this.ctx) return;

        // Clear canvas
        this.ctx.fillStyle = '#1e1e1e';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw grid
        this.ctx.strokeStyle = '#2a2a2a';
        for (let i = 0; i <= this.tileCount; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(i * this.gridSize, 0);
            this.ctx.lineTo(i * this.gridSize, this.canvas.height);
            this.ctx.stroke();

            this.ctx.beginPath();
            this.ctx.moveTo(0, i * this.gridSize);
            this.ctx.lineTo(this.canvas.width, i * this.gridSize);
            this.ctx.stroke();
        }

        // Draw snake
        this.snake.forEach((segment, index) => {
            this.ctx.fillStyle = index === 0 ? '#4CAF50' : '#66BB6A';
            this.ctx.fillRect(
                segment.x * this.gridSize + 1,
                segment.y * this.gridSize + 1,
                this.gridSize - 2,
                this.gridSize - 2
            );
        });

        // Draw food
        this.ctx.fillStyle = '#F44336';
        this.ctx.fillRect(
            this.food.x * this.gridSize + 1,
            this.food.y * this.gridSize + 1,
            this.gridSize - 2,
            this.gridSize - 2
        );
    },

    /**
     * Place food
     */
    placeFood() {
        do {
            this.food = {
                x: Math.floor(Math.random() * this.tileCount),
                y: Math.floor(Math.random() * this.tileCount)
            };
        } while (this.snake.some(segment => segment.x === this.food.x && segment.y === this.food.y));
    },

    /**
     * Game over
     */
    gameOver() {
        clearInterval(this.gameLoop);
        this.updateStatus(`Game Over! Score: ${this.score}`);
    },

    /**
     * Toggle pause
     */
    togglePause() {
        if (this.gameLoop) {
            clearInterval(this.gameLoop);
            this.gameLoop = null;
            this.updateStatus('Paused');
        } else {
            this.gameLoop = setInterval(() => this.update(), 100);
            this.updateStatus('Playing...');
        }
    },

    /**
     * Update score display
     */
    updateScore() {
        const scoreEl = document.getElementById('snake-score');
        if (scoreEl) scoreEl.textContent = this.score;
    },

    /**
     * Update high score display
     */
    updateHighScore() {
        const highScoreEl = document.getElementById('snake-high-score');
        if (highScoreEl) highScoreEl.textContent = this.highScore;
    },

    /**
     * Update status message
     * @param {string} message - Status message
     */
    updateStatus(message) {
        const status = document.getElementById('snake-status');
        if (status) status.textContent = message;
    },

    /**
     * Handle window close
     */
    onClose() {
        if (this.gameLoop) clearInterval(this.gameLoop);
        this.windowId = null;
        this.canvas = null;
        this.ctx = null;
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Snake;
}
