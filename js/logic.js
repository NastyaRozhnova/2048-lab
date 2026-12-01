import {
    BOARD_SIZE,
    KEY_DIRECTIONS
} from './data.js';

// Перемещение и слияние плиток внутри одной линии
function mergeLine(line) {
    let values = line.filter(value => value !== 0);

    let score = 0;
    let merged;

    do {
        merged = false;

        const newValues = [];

        for (let i = 0; i < values.length; i++) {
            if (values[i] === values[i + 1]) {
                const mergedValue = values[i] * 2;

                newValues.push(mergedValue);
                score += mergedValue;

                merged = true;
                i++;
            } else {
                newValues.push(values[i]);
            }
        }

        values = newValues;

    } while (merged);

    while (values.length < BOARD_SIZE) {
        values.push(0);
    }

    return {
        values,
        score
    };
}

// Получение координат ячейки в зависимости от направления
function getCoordinates(line, index, direction) {
    switch (direction) {
        case 'left':
            return [line, index];

        case 'right':
            return [line, BOARD_SIZE - 1 - index];

        case 'up':
            return [index, line];

        case 'down':
            return [BOARD_SIZE - 1 - index, line];

        default:
            throw new Error('Неизвестное направление');
    }
}

// Перемещение и слияние плиток игрового поля
export function moveBoard(board, direction) {
    const newBoard = board.map(row => [...row]);

    let changed = false;
    let score = 0;

    for (let line = 0; line < BOARD_SIZE; line++) {
        const values = [];

        for (let index = 0; index < BOARD_SIZE; index++) {
            const [row, col] = getCoordinates(
                line, index, direction
            );

            values.push(board[row][col]);
        }

        const result = mergeLine(values);

        score += result.score;

        for (let index = 0; index < BOARD_SIZE; index++) {
            const [row, col] = getCoordinates(
                line, index, direction
            );

            newBoard[row][col] = result.values[index];

            if (newBoard[row][col] !== board[row][col]) {
                changed = true;
            }
        }
    }

    return {
        board: newBoard,
        changed,
        score
    };
}

// Проверка окончания игры
export function isGameOver(board) {
    const directions = Object.values(KEY_DIRECTIONS);

    return directions.every(direction => {
        return !moveBoard(board, direction).changed;
    });
}
