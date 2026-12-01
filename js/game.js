import {
    BOARD_SIZE,
    TILE_VALUES,
    INITIAL_TILE_COUNT,
    MOVE_TILE_COUNT,
    KEY_DIRECTIONS
} from './data.js';

import { moveBoard } from './logic.js';

const gameBoard = document.getElementById('game-board');
const gridContainer = document.getElementById('grid-container');
const tileContainer = document.getElementById('tile-container');
const scoreElement = document.getElementById('score');

let board = [];
let score = 0;

// Создание фоновой сетки
function createGrid() {
    gridContainer.replaceChildren();

    gameBoard.style.setProperty('--board-size', BOARD_SIZE);

    for (let i = 0; i < BOARD_SIZE * BOARD_SIZE; i++) {
        const cell = document.createElement('div');

        cell.classList.add('grid-cell');
        gridContainer.appendChild(cell);
    }
}

// Создание пустого игрового поля
function createEmptyBoard() {
    return Array.from(
        { length: BOARD_SIZE },
        () => Array(BOARD_SIZE).fill(0)
    );
}

// Генерация случайного целого числа
function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Поиск свободных ячеек
function getEmptyCells() {
    const emptyCells = [];

    for (let row = 0; row < BOARD_SIZE; row++) {
        for (let col = 0; col < BOARD_SIZE; col++) {
            if (board[row][col] === 0) {
                emptyCells.push({ row, col });
            }
        }
    }

    return emptyCells;
}

// Добавление случайной плитки
function addRandomTile() {
    const emptyCells = getEmptyCells();

    if (emptyCells.length === 0) {
        return;
    }

    const randomCell = emptyCells[
        getRandomInt(0, emptyCells.length - 1)
    ];

    const randomValue = TILE_VALUES[
        getRandomInt(0, TILE_VALUES.length - 1)
    ];

    board[randomCell.row][randomCell.col] = randomValue;
}

// Отображение плиток
function renderBoard() {
    tileContainer.replaceChildren();

    for (let row = 0; row < BOARD_SIZE; row++) {
        for (let col = 0; col < BOARD_SIZE; col++) {
            const value = board[row][col];

            if (value === 0) {
                continue;
            }

            const tile = document.createElement('div');

            tile.classList.add('tile', `tile-${value}`);
            tile.textContent = value;

            tile.style.gridRow = row + 1;
            tile.style.gridColumn = col + 1;

            tileContainer.appendChild(tile);
        }
    }
}

// Обновление текущего счёта
function renderScore() {
    scoreElement.textContent = score;
}

// Инициализация игры
function initGame() {
    board = createEmptyBoard();
    score = 0;

    const tileCount = getRandomInt(
        INITIAL_TILE_COUNT.min,
        INITIAL_TILE_COUNT.max
    );

    for (let i = 0; i < tileCount; i++) {
        addRandomTile();
    }

    renderBoard();
    renderScore();
}

// Выполнение игрового хода
export function moveTiles(direction) {
    const result = moveBoard(board, direction);

    if (!result.changed) {
        return;
    }

    board = result.board;
    score += result.score;

    const tileCount = getRandomInt(
        MOVE_TILE_COUNT.min,
        MOVE_TILE_COUNT.max
    );

    for (let i = 0; i < tileCount; i++) {
        addRandomTile();
    }

    renderBoard();
    renderScore();
}

// Управление с клавиатуры
function handleKeyDown(event) {
    if (!Object.hasOwn(KEY_DIRECTIONS, event.key)) {
        return;
    }

    if (document.querySelector('dialog[open]')) {
        return;
    }

    const direction = KEY_DIRECTIONS[event.key];

    event.preventDefault();

    moveTiles(direction);
}

createGrid();
initGame();

document.addEventListener('keydown', handleKeyDown);
