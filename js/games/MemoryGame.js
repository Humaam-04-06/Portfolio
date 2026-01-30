/**
 * MemoryGame.js - Memory Card Matching Game
 * 
 * Match pairs of cards
 * 
 * Usage:
 *   MemoryGame.launch();
 */

const MemoryGame = {
    windowId: null,
    cards: [],
    flippedCards: [],
    matchedPairs: 0,
    moves: 0,
    canFlip: true,
    symbols: ['🍎', '🍌', '🍇', '🍊', '🍓', '🍒', '🥝', '🍑'],

    /**
     * Launch Memory Game
     */
    launch() {
        // Create window
        this.windowId = WindowManager.createWindow({
            title: 'Memory Game',
            icon: '🧠',
            width: 500,
            height: 600,
            resizable: false,
            content: this.createContent(),
            onClose: () => {
                this.onClose();
            }
        });

        // Setup event listeners and start game
        setTimeout(() => {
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
            <div class="memory-container">
                <div class="game-header">
                    <div class="game-info">
                        <span>Moves: <strong id="memory-moves">0</strong></span>
                        <span>Pairs: <strong id="memory-pairs">0/8</strong></span>
                    </div>
                    <div class="game-status" id="memory-status">Find all pairs!</div>
                </div>

                <div class="memory-grid" id="memory-grid">
                    <!-- Cards will be generated here -->
                </div>

                <div class="game-controls">
                    <button class="btn-game" id="memory-restart">New Game</button>
                </div>
            </div>
        `;
    },

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Restart button
        document.getElementById('memory-restart')?.addEventListener('click', () => {
            this.startGame();
        });
    },

    /**
     * Start game
     */
    startGame() {
        // Reset state
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.canFlip = true;

        // Create card pairs
        this.cards = [...this.symbols, ...this.symbols]
            .map((symbol, index) => ({ id: index, symbol, matched: false }))
            .sort(() => Math.random() - 0.5);

        // Render cards
        this.renderCards();

        // Update UI
        this.updateMoves();
        this.updatePairs();
        this.updateStatus('Find all pairs!');
    },

    /**
     * Render cards
     */
    renderCards() {
        const grid = document.getElementById('memory-grid');
        if (!grid) return;

        grid.innerHTML = '';

        this.cards.forEach((card, index) => {
            const cardElement = document.createElement('div');
            cardElement.className = 'memory-card';
            cardElement.dataset.index = index;
            cardElement.innerHTML = `
                <div class="card-inner">
                    <div class="card-front">?</div>
                    <div class="card-back">${card.symbol}</div>
                </div>
            `;

            cardElement.addEventListener('click', () => {
                this.flipCard(index);
            });

            grid.appendChild(cardElement);
        });
    },

    /**
     * Flip card
     * @param {number} index - Card index
     */
    flipCard(index) {
        if (!this.canFlip) return;
        if (this.flippedCards.includes(index)) return;
        if (this.cards[index].matched) return;

        // Flip card
        const cardElement = document.querySelector(`.memory-card[data-index="${index}"]`);
        if (cardElement) {
            cardElement.classList.add('flipped');
        }

        this.flippedCards.push(index);

        // Check if two cards are flipped
        if (this.flippedCards.length === 2) {
            this.canFlip = false;
            this.moves++;
            this.updateMoves();

            setTimeout(() => {
                this.checkMatch();
            }, 800);
        }
    },

    /**
     * Check if flipped cards match
     */
    checkMatch() {
        const [index1, index2] = this.flippedCards;
        const card1 = this.cards[index1];
        const card2 = this.cards[index2];

        if (card1.symbol === card2.symbol) {
            // Match found
            card1.matched = true;
            card2.matched = true;
            this.matchedPairs++;
            this.updatePairs();

            // Add matched class
            const cardEl1 = document.querySelector(`.memory-card[data-index="${index1}"]`);
            const cardEl2 = document.querySelector(`.memory-card[data-index="${index2}"]`);
            if (cardEl1) cardEl1.classList.add('matched');
            if (cardEl2) cardEl2.classList.add('matched');

            // Check if game won
            if (this.matchedPairs === this.symbols.length) {
                this.gameWon();
            }
        } else {
            // No match - flip back
            const cardEl1 = document.querySelector(`.memory-card[data-index="${index1}"]`);
            const cardEl2 = document.querySelector(`.memory-card[data-index="${index2}"]`);
            if (cardEl1) cardEl1.classList.remove('flipped');
            if (cardEl2) cardEl2.classList.remove('flipped');
        }

        // Reset flipped cards
        this.flippedCards = [];
        this.canFlip = true;
    },

    /**
     * Game won
     */
    gameWon() {
        this.updateStatus(`🎉 You Won in ${this.moves} moves!`);

        // Publish achievement
        EventBus.publish('achievement.unlock', {
            id: 'game-master'
        });
    },

    /**
     * Update moves display
     */
    updateMoves() {
        const movesEl = document.getElementById('memory-moves');
        if (movesEl) movesEl.textContent = this.moves;
    },

    /**
     * Update pairs display
     */
    updatePairs() {
        const pairsEl = document.getElementById('memory-pairs');
        if (pairsEl) pairsEl.textContent = `${this.matchedPairs}/${this.symbols.length}`;
    },

    /**
     * Update status message
     * @param {string} message - Status message
     */
    updateStatus(message) {
        const status = document.getElementById('memory-status');
        if (status) status.textContent = message;
    },

    /**
     * Handle window close
     */
    onClose() {
        this.windowId = null;
        this.cards = [];
        this.flippedCards = [];
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MemoryGame;
}
