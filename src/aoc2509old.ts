import { run } from 'aoc-copilot';

// This is the original solution I wrote which uses ranges of `outside` x-values.
// The improved coordinate compression version is available in aoc2509.ts

export interface Point { x: number, y: number };
export interface Wall { end1: Point, end2: Point, type: 'h' | 'v', prev?: Wall, next?: Wall };

export function calculateOutsideRanges(points: Point[]) {
    const outsides: [number, number][][] = [];

    // Each point is followed by another point on the same row or column, forming walls
    const walls = points
        .map(({ x: x1, y: y1 }, i, a) => {
            const { x: x2, y: y2 } = a[(i + 1) % a.length]; // Last point wraps around to first
            return {
                end1: { x: Math.min(x1, x2), y: Math.min(y1, y2) }, // Sort based on the non-matching
                end2: { x: Math.max(x1, x2), y: Math.max(y1, y2) }, // coordinate: x or y
                type: x1 === x2 ? 'v' : 'h'
            } as Wall;
        });

    // Allocate each wall to the Y-indices it appears on
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    const ys: Wall[][] = [];
    walls.forEach((wall, i, a) => {
        minX = Math.min(minX, wall.end1.x, wall.end2.x);
        maxX = Math.max(maxX, wall.end1.x, wall.end2.x);
        minY = Math.min(minY, wall.end1.y, wall.end2.y);
        maxY = Math.max(maxY, wall.end1.y, wall.end2.y);
        if (wall.type === 'h') {
            (ys[wall.end1.y] ??= []).push(wall);
        } else {
            for (let y = wall.end1.y + 1; y < wall.end2.y; y++) { // Extremes will be covered by the connected horizontal walls
                (ys[y] ??= []).push(wall);
            }
        }
        wall.prev = a.at(i - 1);
        wall.next = a[(i + 1) % a.length];
    });

    // Calculate the ranges of X values on each Y that are outside of the shape
    ys.forEach((walls, y) => {
        walls.sort((a, b) => a.end1.x - b.end1.x); // Sort left to right
        let x = minX;
        let outside = true;
        for (let wall of walls) {
            if (outside && wall.end1.x != x) {
                (outsides[y] ??= []).push([x, wall.end1.x - 1]); // Outside until before the left end
            }
            x = wall.end2.x + 1; // Resume after the right end
            // Check for a positive/negative plateau (top of an "n" or bottom of a "u") which don't change the inside/outside state
            const plateau = wall.type === 'h' && (
                (wall.prev?.end1.y === wall.end1.y && wall.next?.end1.y === wall.end1.y) || // Negative plateau
                (wall.prev?.end2.y === wall.end1.y && wall.next?.end2.y === wall.end1.y)    // Positive plateau
            );
            // Adjust inside/outside if not a plateau
            outside = plateau ? outside : !outside;
        }
        if (outside && x <= maxX) {
            (outsides[y] ??= []).push([x, maxX]); // Outside until the right-most edge of the shape
        }
    });

    return { outsides, walls, minX, maxX, minY, maxY };
}

async function solve(inputs: string[], part: number) {

    const points = inputs.map(line => {
        const [x, y] = line.split(',').map(Number);
        return { x, y } as Point;
    });

    let outsides: [number, number][][] = [];
    if (part === 2) {
        ({ outsides } = calculateOutsideRanges(points));
    }

    let maxArea = 0;
    for (let [i, { x: x1, y: y1 }] of points.entries()) {
        for (let j = i + 1; j < points.length; j++) {
            const { x: x2, y: y2 } = points[j];
            const minX = Math.min(x1, x2);
            const maxX = Math.max(x1, x2);
            const minY = Math.min(y1, y2);
            const maxY = Math.max(y1, y2);
            if (part === 2 && (
                outsides[y1]?.some(([l, r]) => l <= maxX && r >= minX) ||
                outsides[y2]?.some(([l, r]) => l <= maxX && r >= minX) ||
                outsides.some((ranges, y) => y > minY && y < maxY &&
                    ranges.some(([l, r]) => (l <= minX && r >= minX) || (l <= maxX && r >= maxX))
                )
            )) {
                continue;
            }
            const area = (maxX - minX + 1) * (maxY - minY + 1);
            maxArea = Math.max(maxArea, area);
        }
    }

    return maxArea;

}

run(__filename, solve);