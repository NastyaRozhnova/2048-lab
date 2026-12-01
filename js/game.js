import {
    BOARD_SIZE,
    TILE_VALUES,
    INITIAL_TILE_COUNT,
    MOVE_TILE_COUNT,
    KEY_DIRECTIONS
} from './data.js';

import { moveBoard, isGameOver } from './logic.js';

import { saveGame, loadGame } from './storage.js';

const gameBoard = document.getElementById('game-board');
const gridContainer = document.getElementById('grid-container');
const tileContainer = document.getElementById('tile-container');
const scoreElement = document.getElementById('score');
const gameOverDialog = document.getElementById('game-over-dialog');
const finalScoreElement = document.getElementById('final-score');
const restartButton = document.getElementById('restart-button');
const undoButton = document.getElementById('undo-button');
const gameOverRestartButton = document.getElementById('game-over-restart');
const recordForm = document.getElementById('record-form');
const gameOverMessage = document.getElementById('game-over-message');

let board = [];
let score = 0;
let gameOver = false;
let previousState = null;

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

// Обновление доступности кнопки отмены
function updateUndoButton() {
    undoButton.disabled = previousState === null || gameOver;
}

// Сохранение состояния перед ходом
function savePreviousState() {
    previousState = {
        board: board.map(row => [...row]),
        score: score
    };
}

// Отмена последнего хода
function undoMove() {
    if (previousState === null || gameOver) {
        return;
    }

    board = previousState.board;
    score = previousState.score;

    previousState = null;

    renderBoard();
    renderScore();
    updateUndoButton();

    saveGameState();
}

// Проверка и отображение окончания игры
function checkGameOver() {
    if (!isGameOver(board)) {
        return;
    }

    gameOver = true;
    updateUndoButton();

    finalScoreElement.textContent = `Твой результат: ${score} очков`;

    if (!gameOverDialog.open) {
        gameOverDialog.showModal();
    }
}

// Сохранение текущего состояния игры
function saveGameState() {
    saveGame({
        board,
        score,
        previousState
    });
}

// Восстановление игровой сессии
function restoreGame() {
    const savedState = loadGame();

    if (savedState === null) {
        initGame();
        return;
    }

    board = savedState.board;
    score = savedState.score;
    previousState = savedState.previousState;
    gameOver = false;

    renderBoard();
    renderScore();
    updateUndoButton();

    checkGameOver();
}

// Инициализация игры
function initGame() {
    board = createEmptyBoard();
    score = 0;
    gameOver = false;
    previousState = null;

    const tileCount = getRandomInt(
        INITIAL_TILE_COUNT.min,
        INITIAL_TILE_COUNT.max
    );

    for (let i = 0; i < tileCount; i++) {
        addRandomTile();
    }

    renderBoard();
    renderScore();
    updateUndoButton();

    saveGameState();
}

// Перезапуск игры
function restartGame() {
    if (gameOverDialog.open) {
        gameOverDialog.close();
    }

    recordForm.reset();
    recordForm.hidden = false;

    gameOverMessage.textContent =
        'Введи своё имя, чтобы сохранить результат.';

    finalScoreElement.textContent = '';

    initGame();
}

// Выполнение игрового хода
export function moveTiles(direction) {
    if (gameOver) {
        return;
    }

    const result = moveBoard(board, direction);

    if (!result.changed) {
        checkGameOver();
        return;
    }

    savePreviousState();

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
    updateUndoButton();

    checkGameOver();
    saveGameState();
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
restoreGame();

document.addEventListener('keydown', handleKeyDown);

gameOverDialog.addEventListener('cancel', event => {
    event.preventDefault();
});

restartButton.addEventListener('click', restartGame);
gameOverRestartButton.addEventListener('click', restartGame);
undoButton.addEventListener('click', undoMove);
