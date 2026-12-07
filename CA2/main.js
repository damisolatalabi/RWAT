import { ShapeCard } from './shapecard.js';
import {saveGameResult, getAverageClicks} from './firebase.js';    //checks firebase.js for functions to save and retrieve game results
import {calculatePairs, parseSizeString } from './gameLogic.js';

/**
 * MemoryGame
 * ----------
 * A custom element that renders a memory-style card game board.
 *
 * Usage:
 *   <memory-game size="3 x 4"></memory-game>
 *
 * Game rules implemented in this version:
 *  - Clicking a face-down card flips it and counts as 1 click.
 *  - At most 2 cards may be face-up at once (while comparing).
 *  - If the 2 cards match (same type + colour), they stay face-up
 *    and become "locked" (unclickable).
 *  - If they don't match, they flip back after a short delay.
 *  - When all pairs are locked, the win screen is shown with the
 *    total click count.
 */
class MemoryGame extends HTMLElement {
    static observedAttributes = ["size"];

    // How long (ms) mismatched cards stay visible before flipping back.
    static MISMATCH_DELAY = 900;

    #shadow;
    #board;
    #shapeCards = [];   // all <shape-card> elements currently on the board
    #state = null;      // reset by #resetState(), holds live game data

    constructor() {
        super();
        this.attachShadow({ mode: 'open' }); // creates a shadow DOM for encapsulation
        this.#shadow = this.shadowRoot;
    }

    connectedCallback() {
        this.#renderStyles();
        this.#renderBoard();
        this.#wireUpAverageButton();
    }

    //this method wires up the "Show Average" button to fetch and display the average clicks from Firebase
    #wireUpAverageButton() {
        const btn = document.getElementById('show-average-btn');
        const resultEl = document.getElementById('average-result');

        if (!btn || !resultEl) return;

        btn.onclick = async () => {
            btn.disabled = true; // disable button to prevent multiple clicks while loading
            resultEl.textContent = 'Loading...';
            
            try {
                const avg = await getAverageClicks();
                resultEl.textContent = `Average clicks to win: ${avg.toFixed(1)}`;
            } catch (err) {
                console.error('Failed to fetch average:', err);
                resultEl.textContent = 'Could not load data.';
            } finally {
                btn.disabled = false; // re-enable button after operation completes
            }
        };
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (name === 'size' && oldValue !== null && oldValue !== newValue) {
            this.#renderBoard(); // re-render the board if the size attribute changes
        }
    }

    
    // Size parsing
    

    /**
     * Parses "3 x 4" / "3x4" into { rows, cols }.
     * Also validates that total cards is even (pairs).
     */
    #parseSize() {
        const raw = (this.getAttribute('size') || '').trim();
        const { rows, cols } = parseSizeString(raw);
        
        if (rows <= 0 || cols <= 0) {
            throw new Error("Rows and columns must be positive.");
        }
        return { rows, cols };
    }

    
    // Game state

    /**
     * Creates a fresh state object.
     * `flipped` contains the currently face-up, not-yet-matched cards
     * (max 2). `locked` is true while we're waiting to flip a
     * mismatched pair back, so we ignore extra clicks.
     */
    #resetState() {
        this.#state = {
            clicks: 0,
            flipped: [],    // shape-card elements currently face-up & unresolved
            locked: false,  // true while checking a mismatch
            matched: 0,     // number of matched pairs
            totalPairs: 0,  // number of pairs on the board
        };
    }

    
    // Rendering is split into two parts: styles and the board itself.
    // 

    #renderStyles() {
        if (this.#shadow.querySelector('style#board-styles')) return;

        const style = document.createElement('style');
        style.id = 'board-styles';
        style.textContent = `
            :host { display: block; } /* ensures the custom element behaves like a block-level element in the DOM */

            .board {
                display: grid;
                grid-template-columns: repeat(var(--cols), auto);
                grid-template-rows: repeat(var(--rows), auto);
                gap: 10px;
                justify-content: center;
                margin-top: 2em;
            }

            .board shape-card {
                cursor: pointer;
                user-select: none;
            }

            /* Matched cards are visually "locked" and no longer clickable. */
            .board shape-card.matched {
                cursor: default;
                opacity: 0.85; /* slightly faded to indicate they're done */
            }
        `;
        this.#shadow.appendChild(style);
    }

    /**
     * Builds (or rebuilds) the board:
     *  - resets state,
     *  - generates the shuffled pairs,
     *  - attaches click handlers,
     *  - hides the win screen if it was showing.
     */
    #renderBoard() {
        const { rows, cols } = this.#parseSize();
        const totalCards = rows * cols;
        const pairs = calculatePairs(rows, cols);

        this.#resetState();
        this.#state.totalPairs = pairs;

        this.#board = document.createElement('div');
        this.#board.className = 'board';
        this.#board.style.setProperty('--rows', rows); //connects the css variable --rows to the number of rows in the board
        this.#board.style.setProperty('--cols', cols);
        this.#board.innerHTML = ShapeCard.getUniqueRandomCardsAsHTML(pairs, true);

        this.#shapeCards = [...this.#board.querySelectorAll('shape-card')];
        this.#shapeCards.forEach(card => {
            card.addEventListener('click', () => this.#handleCardClick(card)); //this is an anonymous function that calls the #handleCardClick method with the clicked card as an argument
        });

        const existing = this.#shadow.querySelector('.board');
        if (existing) existing.remove();
        this.#shadow.appendChild(this.#board);

        // Make sure the win screen is hidden on (re)start.
        this.#hideWinScreen();
    }

    // 
    // Click handling / match logic
    // 

    /**
     * Handles a single card click.
     *
     * Rules:
     *  - Ignore clicks while `locked` (checking a mismatched pair).
     *  - Ignore clicks on cards that are already face-up or matched.
     *  - Flip the card and count 1 click.
     *  - When 2 cards are flipped, compare them.
     */
    #handleCardClick(card) {
        if (this.#state.locked) return;
        if (card.classList.contains('matched')) return;
        if (card.isFaceUp()) return; // already flipped

        card.flip();
        this.#state.clicks++;
        this.#state.flipped.push(card);

        if (this.#state.flipped.length === 2) {
            this.#compareFlippedCards();
        }
    }

    /**
     * Called when exactly 2 cards are face-up. Decides match / mismatch.
     */
    #compareFlippedCards() {
        const [a, b] = this.#state.flipped;
        const isMatch =
            a.getAttribute('type') === b.getAttribute('type') &&
            a.getAttribute('colour') === b.getAttribute('colour');

        if (isMatch) {
            // Lock both cards so they can't be clicked again.
            a.classList.add('matched');
            b.classList.add('matched');
            this.#state.flipped = []; // reset for next pair
            this.#state.matched++; //adds 1 to the matched pairs count

            if (this.#state.matched === this.#state.totalPairs) {
                this.#winGame();
            }
        } else {
            // Mismatch: lock input, flip back after a delay.
            this.#state.locked = true;
            setTimeout(() => {
                a.flip();
                b.flip();
                this.#state.flipped = [];
                this.#state.locked = false;
            }, MemoryGame.MISMATCH_DELAY);
        }
    }

    // 
    // Win screen
    // 

    /**
     * Called when every pair has been matched. Hides the board and
     * shows the page-level win screen with the click count.
     */
    #winGame() {
        // The win screen elements live in index.html (see notes).
        const winScreen = document.getElementById('win-screen');
        const winMessage = document.getElementById('win-message');
        const playAgain = document.getElementById('play-again');

        winMessage.textContent =
            `You completed the game in ${this.#state.clicks} clicks!`;

        winScreen.classList.add('show');

        // Hide the board so only the win screen is visible
        // (matches the "different page" look in your screenshot).
        this.style.display = 'none';

        // Save the game result to Firebase
        saveGameResult(this.#state.clicks).catch(err => {
            console.error('Error saving game result:', err);
        });


        // `playAgain` is re-assigned every win so it can't be attached twice.
        // (Using the property instead of addEventListener avoids stacking listeners.)
        playAgain.onclick = () => {
            this.style.display = '';
            this.#renderBoard();
        };
    }

    #hideWinScreen() {
        const winScreen = document.getElementById('win-screen');
        if (winScreen) winScreen.classList.remove('show');
    }
}

customElements.define('memory-game', MemoryGame);