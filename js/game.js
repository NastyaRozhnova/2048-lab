import {
    BOARD_SIZE,
    TILE_VALUES,
    INITIAL_TILE_COUNT,
    MOVE_TILE_COUNT,
    KEY_DIRECTIONS,
    SWIPE_THRESHOLD
} from './data.js';

import { moveBoard, isGameOver } from './logic.js';

import {
    saveGame,
    loadGame,
    saveRecord,
    loadLeaderboard
} from './storage.js';

import { animateMovement } from './animation.js';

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
const playerNameInput = document.getElementById('player-name');
const leaderboardButton = document.getElementById('leaderboard-button');
const leaderboardDialog = document.getElementById('leaderboard-dialog');
const leaderboardBody = document.getElementById('leaderboard-body');
const closeLeaderboardButton = document.getElementById('close-leaderboard');

let board = [];
let score = 0;
let gameOver = false;
let previousState = null;
let recordSaved = false;
let touchStartX = 0;
let touchStartY = 0;
let isAnimating = false;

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

    return randomCell;
}

// Отображение плиток
function renderBoard(mergedCells = [], newCells = []) {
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

            tile.dataset.row = row;
            tile.dataset.col = col;

            tile.style.gridRow = row + 1;
            tile.style.gridColumn = col + 1;

            if (mergedCells.some(cell =>
                cell.row === row && cell.col === col
            )) {
                tile.classList.add('tile-merged');
            }

            if (newCells.some(cell =>
                cell.row === row && cell.col === col
            )) {
                tile.classList.add('tile-new');
            }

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
    undoButton.disabled =
        previousState === null ||
        gameOver ||
        isAnimating;
}

// Блокировка кнопок во время анимации
function setAnimating(value) {
    isAnimating = value;

    restartButton.disabled = value;
    leaderboardButton.disabled = value;

    updateUndoButton();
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

// Отображение таблицы лидеров
function renderLeaderboard() {
    const records = loadLeaderboard();

    leaderboardBody.replaceChildren();

    if (records.length === 0) {
        const row = document.createElement('tr');
        const cell = document.createElement('td');

        cell.colSpan = 3;
        cell.textContent = 'Пока нет сохранённых рекордов';

        row.appendChild(cell);
        leaderboardBody.appendChild(row);

        return;
    }

    records.forEach(record => {
        const row = document.createElement('tr');

        const nameCell = document.createElement('td');
        const scoreCell = document.createElement('td');
        const dateCell = document.createElement('td');

        nameCell.textContent = record.name;
        scoreCell.textContent = record.score;

        dateCell.textContent = new Date(
            record.date
        ).toLocaleDateString('ru-RU');

        row.append(nameCell, scoreCell, dateCell);
        leaderboardBody.appendChild(row);
    });
}

// Открытие таблицы лидеров
function openLeaderboard() {
    renderLeaderboard();
    leaderboardDialog.showModal();
}

// Обновление формы сохранения рекорда
function updateRecordForm() {
    recordForm.hidden = recordSaved;

    gameOverMessage.textContent = recordSaved
        ? 'Ваш рекорд сохранён!'
        : 'Введи своё имя, чтобы сохранить результат.';
}

// Сохранение результата игры
function handleRecordSubmit(event) {
    event.preventDefault();

    if (!gameOver || recordSaved) {
        return;
    }

    const playerName = playerNameInput.value.trim();

    if (playerName === '') {
        gameOverMessage.textContent = 'Пожалуйста, введи имя.';
        playerNameInput.focus();

        return;
    }

    const record = {
        name: playerName,
        score: score,
        date: new Date().toISOString()
    };

    if (!saveRecord(record)) {
        gameOverMessage.textContent =
            'Не удалось сохранить результат. Попробуй ещё раз.';

        return;
    }

    recordSaved = true;

    updateRecordForm();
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

    updateRecordForm();

    if (!gameOverDialog.open) {
        gameOverDialog.showModal();
    }
}

// Сохранение текущего состояния игры
function saveGameState() {
    saveGame({
        board,
        score,
        previousState,
        recordSaved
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
    recordSaved = savedState.recordSaved === true;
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
    recordSaved = false;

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
export async function moveTiles(direction) {
    if (
        gameOver ||
        isAnimating ||
        document.querySelector('dialog[open]')
    ) {
        return;
    }

    const result = moveBoard(board, direction);

    if (!result.changed) {
        checkGameOver();
        return;
    }

    savePreviousState();
    setAnimating(true);

    board = result.board;
    score += result.score;

    const tileCount = getRandomInt(
        MOVE_TILE_COUNT.min,
        MOVE_TILE_COUNT.max
    );

    const newCells = [];

    for (let i = 0; i < tileCount; i++) {
        const cell = addRandomTile();

        if (cell) {
            newCells.push(cell);
        }
    }

    saveGameState();

    try {
        await animateMovement(
            tileContainer,
            gridContainer,
            result.movements
        );
    } catch (error) {
        console.warn('Ошибка анимации:', error);
    } finally {
        renderBoard(result.mergedCells, newCells);
        renderScore();

        setAnimating(false);
        checkGameOver();
    }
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

// Начало касания игрового поля
function handleTouchStart(event) {
    touchStartX = event.touches[0].clientX;
    touchStartY = event.touches[0].clientY;
}

// Определение направления свайпа
function handleTouchEnd(event) {
    if (gameOver || document.querySelector('dialog[open]')) {
        return;
    }

    const touchEndX = event.changedTouches[0].clientX;
    const touchEndY = event.changedTouches[0].clientY;

    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;

    if (
        Math.abs(deltaX) < SWIPE_THRESHOLD &&
        Math.abs(deltaY) < SWIPE_THRESHOLD
    ) {
        return;
    }

    let direction;

    if (Math.abs(deltaX) > Math.abs(deltaY)) {
        direction = deltaX > 0 ? 'right' : 'left';
    } else {
        direction = deltaY > 0 ? 'down' : 'up';
    }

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

leaderboardButton.addEventListener('click', openLeaderboard);

closeLeaderboardButton.addEventListener('click', () => {
    leaderboardDialog.close();
});

recordForm.addEventListener('submit', handleRecordSubmit);

gameBoard.addEventListener('touchstart', handleTouchStart);
gameBoard.addEventListener('touchend', handleTouchEnd);
