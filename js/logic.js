import {
    BOARD_SIZE,
    KEY_DIRECTIONS
} from './data.js';

// Перемещение и слияние плиток внутри одной линии
function mergeLine(line) {
    let values = line
        .map((value, index) => ({
            value,
            sources: [index]
        }))
        .filter(tile => tile.value !== 0);

    let score = 0;
    let merged;

    do {
        merged = false;

        const newValues = [];

        for (let i = 0; i < values.length; i++) {
            if (
                i + 1 < values.length &&
                values[i].value === values[i + 1].value
            ) {
                const mergedValue = values[i].value * 2;

                newValues.push({
                    value: mergedValue,
                    sources: [
                        ...values[i].sources,
                        ...values[i + 1].sources
                    ]
                });

                score += mergedValue;
                merged = true;

                i++;
            } else {
                newValues.push(values[i]);
            }
        }

        values = newValues;

    } while (merged);

    return {
        values,
        score
    };
}

// Получение координат ячейки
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

// Перемещение и слияние плиток
export function moveBoard(board, direction) {
    const newBoard = board.map(row => [...row]);

    let changed = false;
    let score = 0;

    const movements = [];
    const mergedCells = [];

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

            const tile = result.values[index];

            newBoard[row][col] = tile ? tile.value : 0;

            if (newBoard[row][col] !== board[row][col]) {
                changed = true;
            }

            if (!tile) {
                continue;
            }

            if (tile.sources.length > 1) {
                mergedCells.push({ row, col });
            }

            for (const source of tile.sources) {
                const [fromRow, fromCol] = getCoordinates(
                    line, source, direction
                );

                movements.push({
                    fromRow,
                    fromCol,
                    toRow: row,
                    toCol: col
                });
            }
        }
    }

    return {
        board: newBoard,
        changed,
        score,
        movements,
        mergedCells
    };
}

// Проверка окончания игры
export function isGameOver(board) {
    const directions = Object.values(KEY_DIRECTIONS);

    return directions.every(direction => {
        return !moveBoard(board, direction).changed;
    });
}
