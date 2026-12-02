import {
    BOARD_SIZE,
    GAME_STORAGE_KEY,
    LEADERBOARD_STORAGE_KEY,
    LEADERBOARD_LIMIT
} from './data.js';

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

// Загрузка таблицы лидеров
export function loadLeaderboard() {
    try {
        const savedRecords = localStorage.getItem(
            LEADERBOARD_STORAGE_KEY
        );

        if (savedRecords === null) {
            return [];
        }

        const records = JSON.parse(savedRecords);

        if (!Array.isArray(records)) {
            return [];
        }

        return records.filter(record =>
            record !== null &&
            typeof record === 'object' &&
            typeof record.name === 'string' &&
            Number.isSafeInteger(record.score) &&
            record.score >= 0 &&
            typeof record.date === 'string' &&
            !Number.isNaN(Date.parse(record.date))
        );

    } catch (error) {
        console.warn('Не удалось загрузить рекорды:', error);

        return [];
    }
}

// Сохранение нового рекорда
export function saveRecord(record) {
    const records = loadLeaderboard();

    records.push(record);

    records.sort((a, b) => b.score - a.score);

    const topRecords = records.slice(0, LEADERBOARD_LIMIT);

    try {
        localStorage.setItem(
            LEADERBOARD_STORAGE_KEY,
            JSON.stringify(topRecords)
        );

        return true;

    } catch (error) {
        console.warn('Не удалось сохранить рекорд:', error);

        return false;
    }
}
