/**
 * MemoryGame.js
 * Card matching memory game with multiple difficulty levels
 */

class MemoryGame {
    constructor() {
        this.windowId = null;
        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.startTime = null;
        this.timerInterval = null;
        this.difficulty = 'medium'; // easy: 3x4, medium: 4x4, hard: 4x5
        this.cardSymbols = ['🎮', '🎨', '🎭', '🎪', '🎯', '🎲', '🎸', '🎹', '🎺', '🎻', '🏀', '⚽', '🏈', '🎾', '🏐', '🏓', '🎳', '🏏', '🏑', '🏒'];
    }

    launch() {
        if (this.windowId && WindowManager.isWindowActive(this.windowId)) {
            WindowManager.bringToFront(this.windowId);
            return;
        }

        const content = this.createGameContent();

        this.windowId = WindowManager.createWindow({
            appId: 'memory-game',
            title: 'Memory Game',
            icon: '🧠',
            width: 550,
            height: 700,
            content: content,
            onClose: () => {
                this.cleanup();
            }
        });

        this.attachEventListeners();
        this.startNewGame();
        EventBus.publish('app.launch', { appId: 'memory-game', name: 'Memory Game' });
    }

    createGameContent() {
        return `
            <div class="memory-game-container">
                <div class="memory-header">
                    <div class="difficulty-selector">
                        <button class="difficulty-btn" data-difficulty="easy">Easy (3x4)</button>
                        <button class="difficulty-btn active" data-difficulty="medium">Medium (4x4)</button>
                        <button class="difficulty-btn" data-difficulty="hard">Hard (4x5)</button>
                    </div>
                </div>

                <div class="memory-stats">
                    <div class="stat-item">
                        <div class="stat-label">Moves</div>
                        <div class="stat-value" id="memory-moves">0</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-label">Time</div>
                        <div class="stat-value" id="memory-time">00:00</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-label">Pairs</div>
                        <div class="stat-value" id="memory-pairs">0/8</div>
                    </div>
                </div>

                <div class="memory-board" id="memory-board">
                    <!-- Cards will be generated here -->
                </div>

                <div class="memory-controls">
                    <button class="game-btn new-game-btn">New Game</button>
                </div>

                <div class="memory-win-screen" style="display: none;">
                    <div class="win-title">🎉 You Win! 🎉</div>
                    <div class="win-stats">
                        <div>Moves: <span id="win-moves">0</span></div>
                        <div>Time: <span id="win-time">00:00</span></div>
                    </div>
                    <button class="game-btn play-again-btn">Play Again</button>
                </div>
            </div>
        `;
    }

    attachEventListeners() {
        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        // Difficulty selector
        const difficultyBtns = windowElement.querySelectorAll('.difficulty-btn');
        difficultyBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.handleDifficultyChange(e));
        });

        // New game button
        const newGameBtn = windowElement.querySelector('.new-game-btn');
        if (newGameBtn) {
            newGameBtn.addEventListener('click', () => this.startNewGame());
        }

        // Play again button
        const playAgainBtn = windowElement.querySelector('.play-again-btn');
        if (playAgainBtn) {
            playAgainBtn.addEventListener('click', () => this.startNewGame());
        }
    }

    handleDifficultyChange(event) {
        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        const btn = event.target;
        const difficulty = btn.dataset.difficulty;

        // Update active button
        windowElement.querySelectorAll('.difficulty-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        this.difficulty = difficulty;
        this.startNewGame();
    }

    startNewGame() {
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.startTime = Date.now();

        // Clear timer
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }

        // Start timer
        this.timerInterval = setInterval(() => this.updateTimer(), 1000);

        // Generate cards
        this.generateCards();
        this.updateStats();
        this.hideWinScreen();
    }

    generateCards() {
        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        const board = windowElement.querySelector('#memory-board');
        if (!board) return;

        // Determine grid size
        let rows, cols;
        switch (this.difficulty) {
            case 'easy':
                rows = 3;
                cols = 4;
                break;
            case 'medium':
                rows = 4;
                cols = 4;
                break;
            case 'hard':
                rows = 4;
                cols = 5;
                break;
        }

        const totalCards = rows * cols;
        const pairsNeeded = totalCards / 2;

        // Select random symbols
        const selectedSymbols = this.cardSymbols.slice(0, pairsNeeded);
        const cardPairs = [...selectedSymbols, ...selectedSymbols];

        // Shuffle cards
        this.cards = this.shuffleArray(cardPairs).map((symbol, index) => ({
            id: index,
            symbol: symbol,
            isFlipped: false,
            isMatched: false
        }));

        // Set grid layout
        board.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
        board.style.gridTemplateRows = `repeat(${rows}, 1fr)`;

        // Create card elements
        board.innerHTML = this.cards.map(card => `
            <div class="memory-card" data-id="${card.id}">
                <div class="card-inner">
                    <div class="card-front">?</div>
                    <div class="card-back">${card.symbol}</div>
                </div>
            </div>
        `).join('');

        // Attach card click listeners
        const cardElements = board.querySelectorAll('.memory-card');
        cardElements.forEach(cardElement => {
            cardElement.addEventListener('click', (e) => this.handleCardClick(e));
        });
    }

    handleCardClick(event) {
        const cardElement = event.currentTarget;
        const cardId = parseInt(cardElement.dataset.id);
        const card = this.cards[cardId];

        // Prevent clicking on already flipped or matched cards
        if (card.isFlipped || card.isMatched || this.flippedCards.length >= 2) {
            return;
        }

        // Flip card
        card.isFlipped = true;
        cardElement.classList.add('flipped');
        this.flippedCards.push(card);

        // Check for match when two cards are flipped
        if (this.flippedCards.length === 2) {
            this.moves++;
            this.updateStats();
            setTimeout(() => this.checkMatch(), 800);
        }
    }

    checkMatch() {
        const [card1, card2] = this.flippedCards;
        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        const board = windowElement.querySelector('#memory-board');
        if (!board) return;

        if (card1.symbol === card2.symbol) {
            // Match found
            card1.isMatched = true;
            card2.isMatched = true;

            const card1Element = board.querySelector(`.memory-card[data-id="${card1.id}"]`);
            const card2Element = board.querySelector(`.memory-card[data-id="${card2.id}"]`);

            if (card1Element) card1Element.classList.add('matched');
            if (card2Element) card2Element.classList.add('matched');

            this.matchedPairs++;
            this.updateStats();

            // Check for win
            if (this.matchedPairs === this.cards.length / 2) {
                setTimeout(() => this.winGame(), 500);
            }
        } else {
            // No match - flip cards back
            card1.isFlipped = false;
            card2.isFlipped = false;

            const card1Element = board.querySelector(`.memory-card[data-id="${card1.id}"]`);
            const card2Element = board.querySelector(`.memory-card[data-id="${card2.id}"]`);

            if (card1Element) card1Element.classList.remove('flipped');
            if (card2Element) card2Element.classList.remove('flipped');
        }

        this.flippedCards = [];
    }

    winGame() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }

        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        const winScreen = windowElement.querySelector('.memory-win-screen');
        const winMoves = windowElement.querySelector('#win-moves');
        const winTime = windowElement.querySelector('#win-time');

        const elapsedTime = Math.floor((Date.now() - this.startTime) / 1000);
        const minutes = Math.floor(elapsedTime / 60).toString().padStart(2, '0');
        const seconds = (elapsedTime % 60).toString().padStart(2, '0');

        if (winMoves) winMoves.textContent = this.moves;
        if (winTime) winTime.textContent = `${minutes}:${seconds}`;
        if (winScreen) winScreen.style.display = 'flex';
    }

    hideWinScreen() {
        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        const winScreen = windowElement.querySelector('.memory-win-screen');
        if (winScreen) winScreen.style.display = 'none';
    }

    updateStats() {
        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        const movesElement = windowElement.querySelector('#memory-moves');
        const pairsElement = windowElement.querySelector('#memory-pairs');

        if (movesElement) movesElement.textContent = this.moves;
        if (pairsElement) pairsElement.textContent = `${this.matchedPairs}/${this.cards.length / 2}`;
    }

    updateTimer() {
        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        const timeElement = windowElement.querySelector('#memory-time');
        if (!timeElement) return;

        const elapsedTime = Math.floor((Date.now() - this.startTime) / 1000);
        const minutes = Math.floor(elapsedTime / 60).toString().padStart(2, '0');
        const seconds = (elapsedTime % 60).toString().padStart(2, '0');

        timeElement.textContent = `${minutes}:${seconds}`;
    }

    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    cleanup() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        this.windowId = null;
    }
}

// Create singleton instance
const MemoryGameApp = new MemoryGame();
