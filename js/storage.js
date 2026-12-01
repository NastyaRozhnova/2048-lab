import { BOARD_SIZE, GAME_STORAGE_KEY } from './data.js';

// Проверка корректности игрового поля
function isValidBoard(board) {
    return Array.isArray(board) &&
        board.length === BOARD_SIZE &&
        board.every(row =>
            Array.isArray(row) &&
            row.length === BOARD_SIZE &&
            row.every(value =>
                Number.isSafeInteger(value) && value >= 0
            )
        ) &&
        board.some(row => row.some(value => value > 0));
}

// Проверка корректности сохранённого состояния
function isValidState(state) {
    return state !== null &&
        typeof state === 'object' &&
        isValidBoard(state.board) &&
        Number.isSafeInteger(state.score) &&
        state.score >= 0;
}

// Сохранение игровой сессии
export function saveGame(state) {
    try {
        localStorage.setItem(
            GAME_STORAGE_KEY,
            JSON.stringify(state)
        );
    } catch (error) {
        console.warn('Не удалось сохранить игру:', error);
    }
}

// Загрузка игровой сессии
export function loadGame() {
    try {
        const savedGame = localStorage.getItem(
            GAME_STORAGE_KEY
        );

        if (savedGame === null) {
            return null;
        }

        const state = JSON.parse(savedGame);

        if (!isValidState(state)) {
            return null;
        }

        if (!isValidState(state.previousState)) {
            state.previousState = null;
        }

        return state;

    } catch (error) {
        console.warn('Не удалось загрузить игру:', error);

        return null;
    }
}
