import { BOARD_SIZE } from './data.js';

// Перемещение плиток внутри одной линии
function slideLine(line) {
    const values = line.filter(value => value !== 0);

    while (values.length < BOARD_SIZE) {
        values.push(0);
    }

    return values;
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

// Перемещение всех плиток игрового поля
export function moveBoard(board, direction) {
    const newBoard = board.map(row => [...row]);

    let changed = false;

    for (let line = 0; line < BOARD_SIZE; line++) {
        const values = [];

        for (let index = 0; index < BOARD_SIZE; index++) {
            const [row, col] = getCoordinates(
                line, index, direction
            );

            values.push(board[row][col]);
        }

        const movedValues = slideLine(values);

        for (let index = 0; index < BOARD_SIZE; index++) {
            const [row, col] = getCoordinates(
                line, index, direction
            );

            newBoard[row][col] = movedValues[index];

            if (newBoard[row][col] !== board[row][col]) {
                changed = true;
            }
        }
    }

    return {
        board: newBoard,
        changed
    };
}
