/**
 * TicTacToe.js - Tic-Tac-Toe Game
 * 
 * Classic X and O game
 * 
 * Usage:
 *   TicTacToe.launch();
 */

const TicTacToe = {
    windowId: null,
    board: ['', '', '', '', '', '', '', '', ''],
    currentPlayer: 'X',
    gameOver: false,
    scores: { X: 0, O: 0, draws: 0 },

    /**
     * Launch Tic-Tac-Toe
     */
    launch() {
        // Create window
        this.windowId = WindowManager.createWindow({
            title: 'Tic-Tac-Toe',
            icon: '⭕',
            width: 400,
            height: 500,
            resizable: false,
            content: this.createContent(),
            onClose: () => {
                this.onClose();
            }
        });

        // Setup event listeners
        this.setupEventListeners();
    },

    /**
     * Create game content
     * @returns {string} - HTML content
     */
    createContent() {
        return `
            <div class="tictactoe-container">
                <div class="game-header">
                    <div class="game-status" id="ttt-status">Player X's Turn</div>
                    <div class="game-scores">
                        <span>X: <strong id="score-x">0</strong></span>
                        <span>Draws: <strong id="score-draws">0</strong></span>
                        <span>O: <strong id="score-o">0</strong></span>
                    </div>
                </div>

                <div class="ttt-board" id="ttt-board">
                    ${Array(9).fill(0).map((_, i) => `
                        <div class="ttt-cell" data-index="${i}"></div>
                    `).join('')}
                </div>

                <div class="game-controls">
                    <button class="btn-game" id="ttt-reset">New Game</button>
                    <button class="btn-game" id="ttt-clear-scores">Clear Scores</button>
                </div>
            </div>
        `;
    },

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Cell clicks
        document.querySelectorAll('.ttt-cell').forEach(cell => {
            cell.addEventListener('click', () => {
                if (!this.gameOver) {
                    const index = parseInt(cell.dataset.index);
                    this.makeMove(index);
                }
            });
        });

        // Reset button
        document.getElementById('ttt-reset')?.addEventListener('click', () => {
            this.resetGame();
        });

        // Clear scores button
        document.getElementById('ttt-clear-scores')?.addEventListener('click', () => {
            this.clearScores();
        });
    },

    /**
     * Make a move
     * @param {number} index - Cell index
     */
    makeMove(index) {
        if (this.board[index] !== '' || this.gameOver) return;

        // Update board
        this.board[index] = this.currentPlayer;

        // Update UI
        const cell = document.querySelector(`.ttt-cell[data-index="${index}"]`);
        if (cell) {
            cell.textContent = this.currentPlayer;
            cell.classList.add(`player-${this.currentPlayer}`);
        }

        // Check for winner
        if (this.checkWinner()) {
            this.endGame(`Player ${this.currentPlayer} Wins! 🎉`);
            this.scores[this.currentPlayer]++;
            this.updateScores();

            // Publish achievement
            EventBus.publish('achievement.unlock', {
                id: 'game-master'
            });
        } else if (this.board.every(cell => cell !== '')) {
            this.endGame("It's a Draw!");
            this.scores.draws++;
            this.updateScores();
        } else {
            // Switch player
            this.currentPlayer = this.currentPlayer === 'X' ? 'O' : 'X';
            this.updateStatus(`Player ${this.currentPlayer}'s Turn`);
        }
    },

    /**
     * Check for winner
     * @returns {boolean} - True if there's a winner
     */
    checkWinner() {
        const winPatterns = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
            [0, 4, 8], [2, 4, 6]             // Diagonals
        ];

        return winPatterns.some(pattern => {
            const [a, b, c] = pattern;
            if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]) {
                // Highlight winning cells
                pattern.forEach(index => {
                    const cell = document.querySelector(`.ttt-cell[data-index="${index}"]`);
                    if (cell) cell.classList.add('winner');
                });
                return true;
            }
            return false;
        });
    },

    /**
     * End game
     * @param {string} message - End game message
     */
    endGame(message) {
        this.gameOver = true;
        this.updateStatus(message);
    },

    /**
     * Reset game
     */
    resetGame() {
        this.board = ['', '', '', '', '', '', '', '', ''];
        this.currentPlayer = 'X';
        this.gameOver = false;

        // Clear UI
        document.querySelectorAll('.ttt-cell').forEach(cell => {
            cell.textContent = '';
            cell.classList.remove('player-X', 'player-O', 'winner');
        });

        this.updateStatus("Player X's Turn");
    },

    /**
     * Clear scores
     */
    clearScores() {
        this.scores = { X: 0, O: 0, draws: 0 };
        this.updateScores();
    },

    /**
     * Update status message
     * @param {string} message - Status message
     */
    updateStatus(message) {
        const status = document.getElementById('ttt-status');
        if (status) status.textContent = message;
    },

    /**
     * Update scores display
     */
    updateScores() {
        const scoreX = document.getElementById('score-x');
        const scoreO = document.getElementById('score-o');
        const scoreDraws = document.getElementById('score-draws');

        if (scoreX) scoreX.textContent = this.scores.X;
        if (scoreO) scoreO.textContent = this.scores.O;
        if (scoreDraws) scoreDraws.textContent = this.scores.draws;
    },

    /**
     * Handle window close
     */
    onClose() {
        this.windowId = null;
        this.resetGame();
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TicTacToe;
}
