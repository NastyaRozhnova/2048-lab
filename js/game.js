import { BOARD_SIZE } from './data.js';

const gameBoard = document.getElementById('game-board');
const gridContainer = document.getElementById('grid-container');

function createGrid() {
    gridContainer.replaceChildren();

    gameBoard.style.setProperty('--board-size', BOARD_SIZE);

    for (let i = 0; i < BOARD_SIZE * BOARD_SIZE; i++) {
        const cell = document.createElement('div');

        cell.classList.add('grid-cell');
        gridContainer.appendChild(cell);
    }
}

createGrid();
