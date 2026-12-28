import { run } from 'aoc-copilot';
import { adjacents } from 'aoc-copilot/dist/utils';

async function solve(inputs: string[], part: number) {

    const ROLL = '@'; // Roll of wrapping paper
    let totalMovablePaperRolls = 0;
    let grid = inputs.map(row => row.split(''));
    let removed = true;
    while (removed) {
        removed = false;
        const newGrid = grid.map(row => [...row]);
        for (let [y, row] of grid.entries()) {
            for (let [x, thisSpot] of row.entries()) {
                if (thisSpot === ROLL) {
                    let adjacentPaperRolls = 0;
                    for (let [x1, y1] of adjacents(x, y, row.length, grid.length, true)) {
                        if (grid[y1][x1] === ROLL) {
                            adjacentPaperRolls++;
                        }
                    }
                    if (adjacentPaperRolls < 4) { // If fewer than 4 than it's accessible
                        totalMovablePaperRolls++;
                        if (part === 2) {
                            removed = true;
                            newGrid[y][x] = '.';
                        }
                    }
                }
            }
        }
        grid = newGrid;
    }

    return totalMovablePaperRolls;
}

run(__filename, solve);