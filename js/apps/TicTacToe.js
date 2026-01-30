/**
 * TicTacToe.js
 * Classic Tic-Tac-Toe game with Player vs Player and Player vs AI modes
 */

class TicTacToe {
    constructor() {
        this.windowId = null;
        this.board = Array(9).fill(null);
        this.currentPlayer = 'X';
        this.gameMode = 'pvp'; // 'pvp' or 'ai'
        this.gameActive = true;
        this.scores = { X: 0, O: 0, draws: 0 };
        this.winningCombinations = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
            [0, 4, 8], [2, 4, 6]              // Diagonals
        ];
    }

    launch() {
        if (this.windowId && WindowManager.isWindowActive(this.windowId)) {
            WindowManager.bringToFront(this.windowId);
            return;
        }

        const content = this.createGameContent();

        this.windowId = WindowManager.createWindow({
            appId: 'tictactoe',
            title: 'Tic-Tac-Toe',
            icon: '⭕',
            width: 500,
            height: 600,
            content: content,
            onClose: () => {
                this.windowId = null;
            }
        });

        this.attachEventListeners();
        EventBus.publish('app.launch', { appId: 'tictactoe', name: 'Tic-Tac-Toe' });
    }

    createGameContent() {
        return `
            <div class="tictactoe-container">
                <div class="tictactoe-header">
                    <div class="game-mode-selector">
                        <button class="mode-btn active" data-mode="pvp">Player vs Player</button>
                        <button class="mode-btn" data-mode="ai">Player vs AI</button>
                    </div>
                    <div class="game-status">Player X's Turn</div>
                </div>

                <div class="tictactoe-board">
                    ${Array(9).fill(0).map((_, i) => `
                        <div class="tictactoe-cell" data-index="${i}"></div>
                    `).join('')}
                </div>

                <div class="tictactoe-controls">
                    <button class="game-btn reset-btn">New Game</button>
                </div>

                <div class="tictactoe-scoreboard">
                    <div class="score-item">
                        <div class="score-label">Player X</div>
                        <div class="score-value" id="score-x">0</div>
                    </div>
                    <div class="score-item">
                        <div class="score-label">Draws</div>
                        <div class="score-value" id="score-draws">0</div>
                    </div>
                    <div class="score-item">
                        <div class="score-label">Player O</div>
                        <div class="score-value" id="score-o">0</div>
                    </div>
                </div>
            </div>
        `;
    }

    attachEventListeners() {
        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        // Cell click handlers
        const cells = windowElement.querySelectorAll('.tictactoe-cell');
        cells.forEach(cell => {
            cell.addEventListener('click', (e) => this.handleCellClick(e));
        });

        // Mode selector
        const modeBtns = windowElement.querySelectorAll('.mode-btn');
        modeBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.handleModeChange(e));
        });

        // Reset button
        const resetBtn = windowElement.querySelector('.reset-btn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => this.resetGame());
        }
    }

    handleCellClick(event) {
        const cell = event.target;
        const index = parseInt(cell.dataset.index);

        if (!this.gameActive || this.board[index] !== null) {
            return;
        }

        this.makeMove(index, this.currentPlayer);

        if (this.gameActive && this.gameMode === 'ai' && this.currentPlayer === 'O') {
            setTimeout(() => this.makeAIMove(), 500);
        }
    }

    makeMove(index, player) {
        this.board[index] = player;
        this.updateCell(index, player);

        const result = this.checkGameEnd();
        if (result) {
            this.endGame(result);
        } else {
            this.currentPlayer = this.currentPlayer === 'X' ? 'O' : 'X';
            this.updateStatus();
        }
    }

    makeAIMove() {
        if (!this.gameActive) return;

        const move = this.getBestMove();
        if (move !== -1) {
            this.makeMove(move, 'O');
        }
    }

    getBestMove() {
        // Try to win
        for (let i = 0; i < 9; i++) {
            if (this.board[i] === null) {
                this.board[i] = 'O';
                if (this.checkWinner('O')) {
                    this.board[i] = null;
                    return i;
                }
                this.board[i] = null;
            }
        }

        // Block player from winning
        for (let i = 0; i < 9; i++) {
            if (this.board[i] === null) {
                this.board[i] = 'X';
                if (this.checkWinner('X')) {
                    this.board[i] = null;
                    return i;
                }
                this.board[i] = null;
            }
        }

        // Take center if available
        if (this.board[4] === null) {
            return 4;
        }

        // Take a corner
        const corners = [0, 2, 6, 8];
        const availableCorners = corners.filter(i => this.board[i] === null);
        if (availableCorners.length > 0) {
            return availableCorners[Math.floor(Math.random() * availableCorners.length)];
        }

        // Take any available space
        const availableSpaces = this.board.map((val, idx) => val === null ? idx : null).filter(val => val !== null);
        return availableSpaces.length > 0 ? availableSpaces[0] : -1;
    }

    checkGameEnd() {
        if (this.checkWinner('X')) return 'X';
        if (this.checkWinner('O')) return 'O';
        if (this.board.every(cell => cell !== null)) return 'draw';
        return null;
    }

    checkWinner(player) {
        return this.winningCombinations.some(combination => {
            return combination.every(index => this.board[index] === player);
        });
    }

    endGame(result) {
        this.gameActive = false;

        if (result === 'draw') {
            this.scores.draws++;
            this.updateStatus('It\'s a Draw!');
        } else {
            this.scores[result]++;
            this.updateStatus(`Player ${result} Wins! 🎉`);
            this.highlightWinningCombination(result);
        }

        this.updateScoreboard();
    }

    highlightWinningCombination(player) {
        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        for (const combination of this.winningCombinations) {
            if (combination.every(index => this.board[index] === player)) {
                combination.forEach(index => {
                    const cell = windowElement.querySelector(`.tictactoe-cell[data-index="${index}"]`);
                    if (cell) {
                        cell.classList.add('winning-cell');
                    }
                });
                break;
            }
        }
    }

    updateCell(index, player) {
        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        const cell = windowElement.querySelector(`.tictactoe-cell[data-index="${index}"]`);
        if (cell) {
            cell.textContent = player;
            cell.classList.add('filled');
        }
    }

    updateStatus(message = null) {
        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        const statusElement = windowElement.querySelector('.game-status');
        if (statusElement) {
            if (message) {
                statusElement.textContent = message;
            } else {
                const playerName = this.gameMode === 'ai' && this.currentPlayer === 'O' ? 'AI' : `Player ${this.currentPlayer}`;
                statusElement.textContent = `${playerName}'s Turn`;
            }
        }
    }

    updateScoreboard() {
        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        const scoreX = windowElement.querySelector('#score-x');
        const scoreO = windowElement.querySelector('#score-o');
        const scoreDraws = windowElement.querySelector('#score-draws');

        if (scoreX) scoreX.textContent = this.scores.X;
        if (scoreO) scoreO.textContent = this.scores.O;
        if (scoreDraws) scoreDraws.textContent = this.scores.draws;
    }

    handleModeChange(event) {
        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        const btn = event.target;
        const mode = btn.dataset.mode;

        // Update active button
        windowElement.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        this.gameMode = mode;
        this.resetGame();
    }

    resetGame() {
        this.board = Array(9).fill(null);
        this.currentPlayer = 'X';
        this.gameActive = true;

        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        const cells = windowElement.querySelectorAll('.tictactoe-cell');
        cells.forEach(cell => {
            cell.textContent = '';
            cell.classList.remove('filled', 'winning-cell');
        });

        this.updateStatus();
    }
}

// Create singleton instance
const TicTacToeApp = new TicTacToe();
