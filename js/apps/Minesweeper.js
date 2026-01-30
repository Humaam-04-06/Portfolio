/**
 * Minesweeper.js
 * Classic Minesweeper game with theme-aware UI
 * Adapts to KairoOS theme (XP, 7, 10, 11)
 */

class Minesweeper {
    constructor() {
        this.windowId = null;
        this.board = [];
        this.revealed = [];
        this.flagged = [];
        this.rows = 9;
        this.cols = 9;
        this.mines = 10;
        this.difficulty = 'beginner';
        this.gameActive = false;
        this.firstClick = true;
        this.timer = 0;
        this.timerInterval = null;
        this.flagsPlaced = 0;
        this.cellsRevealed = 0;

        // Difficulty presets
        this.difficulties = {
            beginner: { rows: 9, cols: 9, mines: 10 },
            intermediate: { rows: 16, cols: 16, mines: 40 },
            expert: { rows: 16, cols: 30, mines: 99 }
        };

        // Theme colors (adapts to OS theme)
        this.themes = {
            xp: {
                primary: '#0078d7',
                secondary: '#e3f2fd',
                danger: '#d32f2f',
                success: '#388e3c',
                cellBg: '#c0c0c0',
                cellRevealed: '#ffffff',
                border: '#808080',
                gradient: 'linear-gradient(180deg, #ffffff 0%, #c0c0c0 100%)'
            },
            win7: {
                primary: '#1e88e5',
                secondary: '#e1f5fe',
                danger: '#e53935',
                success: '#43a047',
                cellBg: 'rgba(255, 255, 255, 0.1)',
                cellRevealed: 'rgba(255, 255, 255, 0.3)',
                border: 'rgba(255, 255, 255, 0.2)',
                gradient: 'linear-gradient(180deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.05) 100%)'
            },
            win10: {
                primary: '#0078d4',
                secondary: '#f3f3f3',
                danger: '#e81123',
                success: '#107c10',
                cellBg: '#f0f0f0',
                cellRevealed: '#ffffff',
                border: '#d1d1d1',
                gradient: 'linear-gradient(180deg, #fafafa 0%, #f0f0f0 100%)'
            },
            win11: {
                primary: '#0067c0',
                secondary: '#f9f9f9',
                danger: '#d13438',
                success: '#0f7b0f',
                cellBg: '#f3f3f3',
                cellRevealed: '#ffffff',
                border: '#e0e0e0',
                gradient: 'linear-gradient(180deg, #ffffff 0%, #f5f5f5 100%)'
            }
        };
    }

    launch() {
        if (this.windowId && WindowManager.isWindowActive(this.windowId)) {
            WindowManager.bringToFront(this.windowId);
            return;
        }

        const content = this.createGameContent();

        this.windowId = WindowManager.createWindow({
            appId: 'minesweeper',
            title: 'Minesweeper',
            icon: '💣',
            width: 600,
            height: 700,
            content: content,
            onClose: () => {
                this.cleanup();
            }
        });

        this.initializeGame();
        EventBus.publish('app.launch', { appId: 'minesweeper', name: 'Minesweeper' });
    }

    createGameContent() {
        return `
            <div class="minesweeper-container">
                <div class="minesweeper-header">
                    <div class="difficulty-selector">
                        <button class="diff-btn active" data-difficulty="beginner">
                            <span class="diff-icon">🟢</span>
                            <span class="diff-name">Beginner</span>
                            <span class="diff-info">9×9 (10 mines)</span>
                        </button>
                        <button class="diff-btn" data-difficulty="intermediate">
                            <span class="diff-icon">🟡</span>
                            <span class="diff-name">Intermediate</span>
                            <span class="diff-info">16×16 (40 mines)</span>
                        </button>
                        <button class="diff-btn" data-difficulty="expert">
                            <span class="diff-icon">🔴</span>
                            <span class="diff-name">Expert</span>
                            <span class="diff-info">16×30 (99 mines)</span>
                        </button>
                    </div>
                </div>

                <div class="minesweeper-stats">
                    <div class="stat-item">
                        <div class="stat-icon">💣</div>
                        <div class="stat-value" id="mines-remaining">10</div>
                        <div class="stat-label">Mines</div>
                    </div>
                    <div class="stat-item">
                        <button class="face-btn" id="face-btn">😊</button>
                    </div>
                    <div class="stat-item">
                        <div class="stat-icon">⏱️</div>
                        <div class="stat-value" id="timer-display">000</div>
                        <div class="stat-label">Time</div>
                    </div>
                </div>

                <div class="minesweeper-board-container">
                    <div class="minesweeper-board" id="minesweeper-board">
                        <!-- Board will be generated here -->
                    </div>
                </div>

                <div class="minesweeper-controls">
                    <button class="game-btn new-game-btn">
                        <span class="btn-icon">🎮</span>
                        New Game
                    </button>
                    <button class="game-btn hint-btn" id="hint-btn">
                        <span class="btn-icon">💡</span>
                        Hint
                    </button>
                </div>

                <div class="minesweeper-instructions">
                    <div class="instruction-row">
                        <span class="instruction-icon">🖱️</span>
                        <span class="instruction-text"><strong>Left Click:</strong> Reveal cell</span>
                    </div>
                    <div class="instruction-row">
                        <span class="instruction-icon">🚩</span>
                        <span class="instruction-text"><strong>Right Click:</strong> Place/Remove flag</span>
                    </div>
                </div>

                <div class="game-over-overlay" style="display: none;">
                    <div class="game-over-content">
                        <div class="game-over-icon">💥</div>
                        <div class="game-over-title">Game Over!</div>
                        <div class="game-over-message"></div>
                        <button class="game-btn play-again-btn">Play Again</button>
                    </div>
                </div>
            </div>
        `;
    }

    initializeGame() {
        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        this.applyTheme();
        this.attachEventListeners();
        this.startNewGame();
    }

    applyTheme() {
        // Detect current OS theme from ThemeEngine
        const currentTheme = this.getCurrentTheme();
        const theme = this.themes[currentTheme] || this.themes.xp;

        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        // Apply theme CSS variables
        const container = windowElement.querySelector('.minesweeper-container');
        if (container) {
            container.style.setProperty('--theme-primary', theme.primary);
            container.style.setProperty('--theme-secondary', theme.secondary);
            container.style.setProperty('--theme-danger', theme.danger);
            container.style.setProperty('--theme-success', theme.success);
            container.style.setProperty('--theme-cell-bg', theme.cellBg);
            container.style.setProperty('--theme-cell-revealed', theme.cellRevealed);
            container.style.setProperty('--theme-border', theme.border);
            container.style.setProperty('--theme-gradient', theme.gradient);
        }
    }

    getCurrentTheme() {
        // Try to get theme from ThemeEngine
        if (typeof ThemeEngine !== 'undefined' && ThemeEngine.currentTheme) {
            return ThemeEngine.currentTheme;
        }

        // Fallback: check stylesheet link
        const themeLink = document.getElementById('theme-stylesheet');
        if (themeLink) {
            const href = themeLink.getAttribute('href');
            if (href.includes('win11')) return 'win11';
            if (href.includes('win10')) return 'win10';
            if (href.includes('win7')) return 'win7';
        }

        return 'xp'; // Default to XP theme
    }

    attachEventListeners() {
        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        // Difficulty buttons
        const diffBtns = windowElement.querySelectorAll('.diff-btn');
        diffBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.changeDifficulty(e));
        });

        // Face button (new game)
        const faceBtn = windowElement.querySelector('#face-btn');
        if (faceBtn) {
            faceBtn.addEventListener('click', () => this.startNewGame());
        }

        // New game button
        const newGameBtn = windowElement.querySelector('.new-game-btn');
        if (newGameBtn) {
            newGameBtn.addEventListener('click', () => this.startNewGame());
        }

        // Play again button
        const playAgainBtn = windowElement.querySelector('.play-again-btn');
        if (playAgainBtn) {
            playAgainBtn.addEventListener('click', () => {
                this.hideGameOver();
                this.startNewGame();
            });
        }

        // Hint button
        const hintBtn = windowElement.querySelector('#hint-btn');
        if (hintBtn) {
            hintBtn.addEventListener('click', () => this.showHint());
        }
    }

    changeDifficulty(event) {
        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        const btn = event.currentTarget;
        const difficulty = btn.dataset.difficulty;

        // Update active button
        windowElement.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        this.difficulty = difficulty;
        const config = this.difficulties[difficulty];
        this.rows = config.rows;
        this.cols = config.cols;
        this.mines = config.mines;

        this.startNewGame();
    }

    startNewGame() {
        this.board = [];
        this.revealed = [];
        this.flagged = [];
        this.gameActive = true;
        this.firstClick = true;
        this.timer = 0;
        this.flagsPlaced = 0;
        this.cellsRevealed = 0;

        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }

        this.initializeBoard();
        this.renderBoard();
        this.updateStats();
        this.updateFace('😊');
    }

    initializeBoard() {
        // Create empty board
        for (let row = 0; row < this.rows; row++) {
            this.board[row] = [];
            this.revealed[row] = [];
            this.flagged[row] = [];
            for (let col = 0; col < this.cols; col++) {
                this.board[row][col] = 0;
                this.revealed[row][col] = false;
                this.flagged[row][col] = false;
            }
        }
    }

    placeMines(excludeRow, excludeCol) {
        let minesPlaced = 0;

        while (minesPlaced < this.mines) {
            const row = Math.floor(Math.random() * this.rows);
            const col = Math.floor(Math.random() * this.cols);

            // Don't place mine on first click or adjacent cells
            if (row === excludeRow && col === excludeCol) continue;
            if (Math.abs(row - excludeRow) <= 1 && Math.abs(col - excludeCol) <= 1) continue;

            if (this.board[row][col] !== -1) {
                this.board[row][col] = -1; // -1 represents a mine
                minesPlaced++;
            }
        }

        // Calculate numbers for non-mine cells
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                if (this.board[row][col] !== -1) {
                    this.board[row][col] = this.countAdjacentMines(row, col);
                }
            }
        }
    }

    countAdjacentMines(row, col) {
        let count = 0;
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                if (dr === 0 && dc === 0) continue;
                const newRow = row + dr;
                const newCol = col + dc;
                if (this.isValidCell(newRow, newCol) && this.board[newRow][newCol] === -1) {
                    count++;
                }
            }
        }
        return count;
    }

    isValidCell(row, col) {
        return row >= 0 && row < this.rows && col >= 0 && col < this.cols;
    }

    renderBoard() {
        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        const boardElement = windowElement.querySelector('#minesweeper-board');
        if (!boardElement) return;

        boardElement.innerHTML = '';
        boardElement.style.gridTemplateColumns = `repeat(${this.cols}, 1fr)`;
        boardElement.style.gridTemplateRows = `repeat(${this.rows}, 1fr)`;

        // Calculate cell size based on difficulty
        const cellSize = this.difficulty === 'expert' ? '20px' : '30px';
        boardElement.style.setProperty('--cell-size', cellSize);

        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                const cell = document.createElement('div');
                cell.className = 'mine-cell';
                cell.dataset.row = row;
                cell.dataset.col = col;

                // Left click to reveal
                cell.addEventListener('click', () => this.handleCellClick(row, col));

                // Right click to flag
                cell.addEventListener('contextmenu', (e) => {
                    e.preventDefault();
                    this.handleCellRightClick(row, col);
                });

                boardElement.appendChild(cell);
            }
        }
    }

    handleCellClick(row, col) {
        if (!this.gameActive || this.revealed[row][col] || this.flagged[row][col]) {
            return;
        }

        // First click - place mines
        if (this.firstClick) {
            this.placeMines(row, col);
            this.firstClick = false;
            this.startTimer();
        }

        // Hit a mine
        if (this.board[row][col] === -1) {
            this.gameOver(false);
            return;
        }

        // Reveal cell
        this.revealCell(row, col);

        // Check win condition
        if (this.checkWin()) {
            this.gameOver(true);
        }
    }

    handleCellRightClick(row, col) {
        if (!this.gameActive || this.revealed[row][col]) {
            return;
        }

        this.flagged[row][col] = !this.flagged[row][col];
        this.flagsPlaced += this.flagged[row][col] ? 1 : -1;

        this.updateCellDisplay(row, col);
        this.updateStats();
    }

    revealCell(row, col) {
        if (!this.isValidCell(row, col) || this.revealed[row][col] || this.flagged[row][col]) {
            return;
        }

        this.revealed[row][col] = true;
        this.cellsRevealed++;
        this.updateCellDisplay(row, col);

        // If empty cell, reveal adjacent cells recursively
        if (this.board[row][col] === 0) {
            for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                    if (dr === 0 && dc === 0) continue;
                    this.revealCell(row + dr, col + dc);
                }
            }
        }
    }

    updateCellDisplay(row, col) {
        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        const cell = windowElement.querySelector(`.mine-cell[data-row="${row}"][data-col="${col}"]`);
        if (!cell) return;

        if (this.flagged[row][col]) {
            cell.classList.add('flagged');
            cell.textContent = '🚩';
        } else if (this.revealed[row][col]) {
            cell.classList.add('revealed');
            cell.classList.remove('flagged');

            const value = this.board[row][col];
            if (value === -1) {
                cell.textContent = '💣';
                cell.classList.add('mine');
            } else if (value > 0) {
                cell.textContent = value;
                cell.classList.add(`number-${value}`);
            }
        } else {
            cell.classList.remove('flagged');
            cell.textContent = '';
        }
    }

    checkWin() {
        const totalCells = this.rows * this.cols;
        const safeCells = totalCells - this.mines;
        return this.cellsRevealed === safeCells;
    }

    gameOver(won) {
        this.gameActive = false;

        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }

        // Reveal all mines
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                if (this.board[row][col] === -1) {
                    this.revealed[row][col] = true;
                    this.updateCellDisplay(row, col);
                }
            }
        }

        if (won) {
            this.updateFace('😎');
            this.showGameOver('🎉 You Win!', `Time: ${this.timer}s`, 'success');

            // Save high score
            this.saveHighScore();
        } else {
            this.updateFace('😵');
            this.showGameOver('💥 Game Over!', 'You hit a mine!', 'failure');
        }
    }

    showGameOver(title, message, type) {
        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        const overlay = windowElement.querySelector('.game-over-overlay');
        const titleEl = windowElement.querySelector('.game-over-title');
        const messageEl = windowElement.querySelector('.game-over-message');
        const iconEl = windowElement.querySelector('.game-over-icon');

        if (overlay) overlay.style.display = 'flex';
        if (titleEl) titleEl.textContent = title;
        if (messageEl) messageEl.textContent = message;
        if (iconEl) iconEl.textContent = type === 'success' ? '🎉' : '💥';
    }

    hideGameOver() {
        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        const overlay = windowElement.querySelector('.game-over-overlay');
        if (overlay) overlay.style.display = 'none';
    }

    startTimer() {
        this.timerInterval = setInterval(() => {
            this.timer++;
            this.updateTimerDisplay();
        }, 1000);
    }

    updateTimerDisplay() {
        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        const timerDisplay = windowElement.querySelector('#timer-display');
        if (timerDisplay) {
            timerDisplay.textContent = String(this.timer).padStart(3, '0');
        }
    }

    updateStats() {
        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        const minesRemaining = windowElement.querySelector('#mines-remaining');
        if (minesRemaining) {
            minesRemaining.textContent = this.mines - this.flagsPlaced;
        }
    }

    updateFace(emoji) {
        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        const faceBtn = windowElement.querySelector('#face-btn');
        if (faceBtn) {
            faceBtn.textContent = emoji;
        }
    }

    showHint() {
        if (!this.gameActive || this.firstClick) return;

        // Find a safe unrevealed cell
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                if (!this.revealed[row][col] && !this.flagged[row][col] && this.board[row][col] !== -1) {
                    const windowElement = document.getElementById(this.windowId);
                    if (!windowElement) return;

                    const cell = windowElement.querySelector(`.mine-cell[data-row="${row}"][data-col="${col}"]`);
                    if (cell) {
                        cell.classList.add('hint');
                        setTimeout(() => cell.classList.remove('hint'), 1000);
                    }
                    return;
                }
            }
        }
    }

    saveHighScore() {
        const key = `minesweeper-highscore-${this.difficulty}`;
        const currentBest = StateManager.load(key, 999999);

        if (this.timer < currentBest) {
            StateManager.save(key, this.timer);
            console.log(`New high score for ${this.difficulty}: ${this.timer}s`);
        }
    }

    cleanup() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        this.windowId = null;
    }
}

// Create singleton instance
const MinesweeperApp = new Minesweeper();
