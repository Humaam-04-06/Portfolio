/**
 * Snake.js
 * Classic Snake game with canvas rendering
 */

class Snake {
    constructor() {
        this.windowId = null;
        this.canvas = null;
        this.ctx = null;
        this.gridSize = 20;
        this.tileCount = 20;
        this.snake = [];
        this.food = { x: 0, y: 0 };
        this.direction = { x: 1, y: 0 };
        this.nextDirection = { x: 1, y: 0 };
        this.score = 0;
        this.highScore = 0;
        this.gameLoop = null;
        this.gameSpeed = 150;
        this.isPaused = false;
        this.isGameOver = false;
    }

    launch() {
        if (this.windowId && WindowManager.isWindowActive(this.windowId)) {
            WindowManager.bringToFront(this.windowId);
            return;
        }

        const content = this.createGameContent();

        this.windowId = WindowManager.createWindow({
            appId: 'snake',
            title: 'Snake',
            icon: '🐍',
            width: 500,
            height: 600,
            content: content,
            onClose: () => {
                this.cleanup();
            }
        });

        this.initializeGame();
        EventBus.publish('app.launch', { appId: 'snake', name: 'Snake' });
    }

    createGameContent() {
        return `
            <div class="snake-container">
                <div class="snake-header">
                    <div class="snake-score">
                        <div class="score-label">Score</div>
                        <div class="score-value" id="snake-score">0</div>
                    </div>
                    <div class="snake-high-score">
                        <div class="score-label">High Score</div>
                        <div class="score-value" id="snake-high-score">0</div>
                    </div>
                </div>

                <div class="snake-game-area">
                    <canvas id="snake-canvas" width="400" height="400"></canvas>
                    <div class="snake-game-over" style="display: none;">
                        <div class="game-over-title">Game Over!</div>
                        <div class="game-over-score">Score: <span id="final-score">0</span></div>
                        <button class="game-btn restart-btn">Play Again</button>
                    </div>
                </div>

                <div class="snake-controls">
                    <button class="game-btn pause-btn">Pause</button>
                    <button class="game-btn restart-btn">Restart</button>
                </div>

                <div class="snake-instructions">
                    <div class="instruction-title">Controls</div>
                    <div class="instruction-text">Use Arrow Keys or WASD to move</div>
                    <div class="instruction-text">Press Space to pause</div>
                </div>
            </div>
        `;
    }

    initializeGame() {
        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        this.canvas = windowElement.querySelector('#snake-canvas');
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d');

        // Load high score
        this.highScore = StateManager.load('snake-high-score', 0);
        this.updateHighScore();

        this.attachEventListeners();
        this.startNewGame();
    }

    attachEventListeners() {
        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        // Keyboard controls
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));

        // Pause button
        const pauseBtn = windowElement.querySelector('.pause-btn');
        if (pauseBtn) {
            pauseBtn.addEventListener('click', () => this.togglePause());
        }

        // Restart buttons
        const restartBtns = windowElement.querySelectorAll('.restart-btn');
        restartBtns.forEach(btn => {
            btn.addEventListener('click', () => this.startNewGame());
        });
    }

    handleKeyPress(event) {
        if (!this.windowId || !WindowManager.isWindowActive(this.windowId)) return;

        const key = event.key.toLowerCase();

        // Pause
        if (key === ' ') {
            event.preventDefault();
            this.togglePause();
            return;
        }

        if (this.isPaused || this.isGameOver) return;

        // Direction controls
        const directions = {
            'arrowup': { x: 0, y: -1 },
            'w': { x: 0, y: -1 },
            'arrowdown': { x: 0, y: 1 },
            's': { x: 0, y: 1 },
            'arrowleft': { x: -1, y: 0 },
            'a': { x: -1, y: 0 },
            'arrowright': { x: 1, y: 0 },
            'd': { x: 1, y: 0 }
        };

        const newDirection = directions[key];
        if (newDirection) {
            event.preventDefault();
            // Prevent 180-degree turns
            if (newDirection.x !== -this.direction.x || newDirection.y !== -this.direction.y) {
                this.nextDirection = newDirection;
            }
        }
    }

    startNewGame() {
        // Reset game state
        this.snake = [
            { x: 10, y: 10 },
            { x: 9, y: 10 },
            { x: 8, y: 10 }
        ];
        this.direction = { x: 1, y: 0 };
        this.nextDirection = { x: 1, y: 0 };
        this.score = 0;
        this.gameSpeed = 150;
        this.isPaused = false;
        this.isGameOver = false;

        this.spawnFood();
        this.updateScore();
        this.hideGameOver();

        // Start game loop
        if (this.gameLoop) {
            clearInterval(this.gameLoop);
        }
        this.gameLoop = setInterval(() => this.update(), this.gameSpeed);
    }

    update() {
        if (this.isPaused || this.isGameOver) return;

        this.direction = this.nextDirection;

        // Move snake
        const head = { x: this.snake[0].x + this.direction.x, y: this.snake[0].y + this.direction.y };

        // Check collisions
        if (this.checkCollision(head)) {
            this.gameOver();
            return;
        }

        this.snake.unshift(head);

        // Check if food is eaten
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 10;
            this.updateScore();
            this.spawnFood();

            // Increase speed
            if (this.score % 50 === 0 && this.gameSpeed > 50) {
                this.gameSpeed -= 10;
                clearInterval(this.gameLoop);
                this.gameLoop = setInterval(() => this.update(), this.gameSpeed);
            }
        } else {
            this.snake.pop();
        }

        this.draw();
    }

    checkCollision(head) {
        // Wall collision
        if (head.x < 0 || head.x >= this.tileCount || head.y < 0 || head.y >= this.tileCount) {
            return true;
        }

        // Self collision
        return this.snake.some(segment => segment.x === head.x && segment.y === head.y);
    }

    spawnFood() {
        do {
            this.food = {
                x: Math.floor(Math.random() * this.tileCount),
                y: Math.floor(Math.random() * this.tileCount)
            };
        } while (this.snake.some(segment => segment.x === this.food.x && segment.y === this.food.y));
    }

    draw() {
        if (!this.ctx) return;

        // Clear canvas
        this.ctx.fillStyle = '#1a1a2e';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw grid
        this.ctx.strokeStyle = '#16213e';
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
            this.ctx.fillStyle = index === 0 ? '#4ecca3' : '#45b393';
            this.ctx.fillRect(
                segment.x * this.gridSize + 1,
                segment.y * this.gridSize + 1,
                this.gridSize - 2,
                this.gridSize - 2
            );
        });

        // Draw food
        this.ctx.fillStyle = '#ff6b6b';
        this.ctx.beginPath();
        this.ctx.arc(
            this.food.x * this.gridSize + this.gridSize / 2,
            this.food.y * this.gridSize + this.gridSize / 2,
            this.gridSize / 2 - 2,
            0,
            Math.PI * 2
        );
        this.ctx.fill();
    }

    togglePause() {
        if (this.isGameOver) return;

        this.isPaused = !this.isPaused;

        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        const pauseBtn = windowElement.querySelector('.pause-btn');
        if (pauseBtn) {
            pauseBtn.textContent = this.isPaused ? 'Resume' : 'Pause';
        }
    }

    gameOver() {
        this.isGameOver = true;
        clearInterval(this.gameLoop);

        // Update high score
        if (this.score > this.highScore) {
            this.highScore = this.score;
            StateManager.save('snake-high-score', this.highScore);
            this.updateHighScore();
        }

        this.showGameOver();
    }

    showGameOver() {
        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        const gameOverScreen = windowElement.querySelector('.snake-game-over');
        const finalScore = windowElement.querySelector('#final-score');

        if (gameOverScreen) gameOverScreen.style.display = 'flex';
        if (finalScore) finalScore.textContent = this.score;
    }

    hideGameOver() {
        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        const gameOverScreen = windowElement.querySelector('.snake-game-over');
        if (gameOverScreen) gameOverScreen.style.display = 'none';
    }

    updateScore() {
        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        const scoreElement = windowElement.querySelector('#snake-score');
        if (scoreElement) scoreElement.textContent = this.score;
    }

    updateHighScore() {
        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        const highScoreElement = windowElement.querySelector('#snake-high-score');
        if (highScoreElement) highScoreElement.textContent = this.highScore;
    }

    cleanup() {
        if (this.gameLoop) {
            clearInterval(this.gameLoop);
        }
        this.windowId = null;
    }
}

// Create singleton instance
const SnakeApp = new Snake();
