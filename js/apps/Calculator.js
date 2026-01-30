/**
 * Calculator.js - Calculator Application
 * 
 * Basic calculator with standard operations
 * 
 * Usage:
 *   Calculator.launch();
 */

const Calculator = {
    windowId: null,
    currentValue: '0',
    previousValue: null,
    operation: null,
    shouldResetDisplay: false,

    /**
     * Launch Calculator
     */
    launch() {
        // Create window
        this.windowId = WindowManager.createWindow({
            title: 'Calculator',
            icon: '🔢',
            width: 320,
            height: 420,
            resizable: false,
            content: this.createContent(),
            onClose: () => {
                this.onClose();
            }
        });

        // Reset state
        this.reset();

        // Setup event listeners
        this.setupEventListeners();
    },

    /**
     * Create calculator content
     * @returns {string} - HTML content
     */
    createContent() {
        return `
            <div class="calculator-container">
                <div class="calculator-display" id="calc-display">0</div>
                <div class="calculator-buttons">
                    <button class="calc-btn calc-clear" data-action="clear">C</button>
                    <button class="calc-btn calc-operator" data-action="backspace">⌫</button>
                    <button class="calc-btn calc-operator" data-action="percent">%</button>
                    <button class="calc-btn calc-operator" data-action="divide">÷</button>
                    
                    <button class="calc-btn calc-number" data-value="7">7</button>
                    <button class="calc-btn calc-number" data-value="8">8</button>
                    <button class="calc-btn calc-number" data-value="9">9</button>
                    <button class="calc-btn calc-operator" data-action="multiply">×</button>
                    
                    <button class="calc-btn calc-number" data-value="4">4</button>
                    <button class="calc-btn calc-number" data-value="5">5</button>
                    <button class="calc-btn calc-number" data-value="6">6</button>
                    <button class="calc-btn calc-operator" data-action="subtract">−</button>
                    
                    <button class="calc-btn calc-number" data-value="1">1</button>
                    <button class="calc-btn calc-number" data-value="2">2</button>
                    <button class="calc-btn calc-number" data-value="3">3</button>
                    <button class="calc-btn calc-operator" data-action="add">+</button>
                    
                    <button class="calc-btn calc-number calc-zero" data-value="0">0</button>
                    <button class="calc-btn calc-number" data-value=".">.</button>
                    <button class="calc-btn calc-equals" data-action="equals">=</button>
                </div>
            </div>
        `;
    },

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        const display = document.getElementById('calc-display');

        // Number buttons
        document.querySelectorAll('.calc-number').forEach(btn => {
            btn.addEventListener('click', () => {
                this.inputNumber(btn.dataset.value);
            });
        });

        // Operator buttons
        document.querySelectorAll('.calc-operator').forEach(btn => {
            btn.addEventListener('click', () => {
                this.handleOperator(btn.dataset.action);
            });
        });

        // Clear button
        document.querySelector('.calc-clear').addEventListener('click', () => {
            this.reset();
        });

        // Equals button
        document.querySelector('.calc-equals').addEventListener('click', () => {
            this.calculate();
        });

        // Keyboard support
        document.addEventListener('keydown', (e) => {
            if (!WindowManager.isWindowActive(this.windowId)) return;

            if (e.key >= '0' && e.key <= '9' || e.key === '.') {
                this.inputNumber(e.key);
            } else if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
                const actionMap = { '+': 'add', '-': 'subtract', '*': 'multiply', '/': 'divide' };
                this.handleOperator(actionMap[e.key]);
            } else if (e.key === 'Enter' || e.key === '=') {
                this.calculate();
            } else if (e.key === 'Escape' || e.key === 'c' || e.key === 'C') {
                this.reset();
            } else if (e.key === 'Backspace') {
                this.handleOperator('backspace');
            }
        });
    },

    /**
     * Input a number
     * @param {string} num - Number to input
     */
    inputNumber(num) {
        const display = document.getElementById('calc-display');

        if (this.shouldResetDisplay) {
            this.currentValue = num;
            this.shouldResetDisplay = false;
        } else {
            if (num === '.' && this.currentValue.includes('.')) return;
            this.currentValue = this.currentValue === '0' ? num : this.currentValue + num;
        }

        display.textContent = this.currentValue;
    },

    /**
     * Handle operator
     * @param {string} action - Operator action
     */
    handleOperator(action) {
        const display = document.getElementById('calc-display');

        switch (action) {
            case 'backspace':
                this.currentValue = this.currentValue.slice(0, -1) || '0';
                display.textContent = this.currentValue;
                break;

            case 'percent':
                this.currentValue = (parseFloat(this.currentValue) / 100).toString();
                display.textContent = this.currentValue;
                break;

            case 'add':
            case 'subtract':
            case 'multiply':
            case 'divide':
                if (this.operation && !this.shouldResetDisplay) {
                    this.calculate();
                }
                this.previousValue = this.currentValue;
                this.operation = action;
                this.shouldResetDisplay = true;
                break;
        }
    },

    /**
     * Calculate result
     */
    calculate() {
        if (!this.operation || !this.previousValue) return;

        const display = document.getElementById('calc-display');
        const prev = parseFloat(this.previousValue);
        const current = parseFloat(this.currentValue);
        let result = 0;

        switch (this.operation) {
            case 'add':
                result = prev + current;
                break;
            case 'subtract':
                result = prev - current;
                break;
            case 'multiply':
                result = prev * current;
                break;
            case 'divide':
                result = current !== 0 ? prev / current : 'Error';
                break;
        }

        this.currentValue = result.toString();
        display.textContent = this.currentValue;

        this.operation = null;
        this.previousValue = null;
        this.shouldResetDisplay = true;

        // Publish achievement event
        EventBus.publish('achievement.unlock', {
            id: 'calculator-user'
        });
    },

    /**
     * Reset calculator
     */
    reset() {
        this.currentValue = '0';
        this.previousValue = null;
        this.operation = null;
        this.shouldResetDisplay = false;

        const display = document.getElementById('calc-display');
        if (display) {
            display.textContent = '0';
        }
    },

    /**
     * Handle window close
     */
    onClose() {
        this.windowId = null;
        this.reset();
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Calculator;
}
