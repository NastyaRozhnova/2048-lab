import {
    BOARD_SIZE,
    MOVE_ANIMATION_DURATION
} from './data.js';

// Анимация перемещения плиток
export async function animateMovement(
    tileContainer,
    gridContainer,
    movements
) {
    const animations = [];

    const tiles = Array.from(tileContainer.children);
    const cells = gridContainer.children;

    // Удаление эффектов предыдущего хода
    tiles.forEach(tile => {
        tile.classList.remove('tile-new', 'tile-merged');
    });

    if (window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches) {
        return;
    }

    for (const movement of movements) {
        const tile = tiles.find(tile =>
            Number(tile.dataset.row) === movement.fromRow &&
            Number(tile.dataset.col) === movement.fromCol
        );

        if (!tile) {
            continue;
        }

        const fromCell = cells[
            movement.fromRow * BOARD_SIZE + movement.fromCol
        ];

        const toCell = cells[
            movement.toRow * BOARD_SIZE + movement.toCol
        ];

        const start = fromCell.getBoundingClientRect();
        const end = toCell.getBoundingClientRect();

        const deltaX = end.left - start.left;
        const deltaY = end.top - start.top;

        if (deltaX === 0 && deltaY === 0) {
            continue;
        }

        const animation = tile.animate(
            [
                {
                    transform: 'translate(0, 0)'
                },
                {
                    transform:
                        `translate(${deltaX}px, ${deltaY}px)`
                }
            ],
            {
                duration: MOVE_ANIMATION_DURATION,
                easing: 'ease-in-out',
                fill: 'forwards'
            }
        );

        animations.push(animation.finished);
    }

    await Promise.allSettled(animations);
}
