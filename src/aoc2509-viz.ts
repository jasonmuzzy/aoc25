// Visualization module - browser-compatible, no Node.js dependencies
// This module exports only the visualization functions and can be safely imported in the browser

export interface Point { x: number; y: number }
export interface Wall { x1: number; y1: number; x2: number; y2: number; type: 'h' | 'v'; prev?: Wall; next?: Wall }

export function* zip<T, U>(a: T[], b: U[]): Generator<[T, U]> {
    const minLen = Math.min(a.length, b.length);
    for (let i = 0; i < minLen; i++) {
        yield [a[i], b[i]];
    }
}

function compressCoordinates(rawCoords: number[]) {
    const coords = [...new Set(rawCoords)].toSorted((a, b) => a - b);
    const crossRef: Map<number, number> = new Map();
    let size = 0;
    for (let [v1, v2] of zip(coords, coords.slice(1))) {
        if (size === 0) crossRef.set(v1, size++);
        if (v2 - v1 > 1) size++;
        crossRef.set(v2, size++);
    }
    return { crossRef, size };
}

function buildWalls(cPoints: Point[]): Wall[] {
    const walls = [...zip(cPoints, cPoints.slice(1).concat([cPoints[0]]))].map(([prev, next]) => ({
        x1: Math.min(prev.x, next.x),
        y1: Math.min(prev.y, next.y),
        x2: Math.max(prev.x, next.x),
        y2: Math.max(prev.y, next.y),
        type: prev.x === next.x ? 'v' : 'h',
    } as Wall));

    for (const [prev, next] of zip(walls, walls.slice(1).concat([walls[0]]))) {
        next.prev = prev;
        prev.next = next;
    }

    return walls;
}

function buildOutlineGrid(cPoints: Point[], xs: Map<number, number>, ys: Map<number, number>, width: number, height: number): number[][] {
    const outline = Array.from({ length: height }, () => Array(width).fill(0) as number[]);
    for (const [i, { x: x1, y: y1 }] of cPoints.entries()) {
        const { x: x2, y: y2 } = cPoints[(i + 1) % cPoints.length];
        const [cx1, cx2] = [x1, x2].toSorted((a, b) => a - b);
        const [cy1, cy2] = [y1, y2].toSorted((a, b) => a - b);
        for (let cx = cx1; cx <= cx2; cx++) {
            for (let cy = cy1; cy <= cy2; cy++) {
                outline[cy][cx] = 1;
            }
        }
    }
    return outline;
}

function fillGrid(outline: number[][], walls: Wall[]): number[][] {
    const grid = outline.map(row => [...row]);
    for (let y = 0; y < outline.length; y++) {
        let inOut = 0;
        for (let x = 0; x < outline[y].length; x++) {
            if (outline[y][x] === 1) {
                const hWall = walls.find(wall => wall.type === 'h' && wall.y1 === y && wall.x1 <= x && wall.x2 >= x);
                if (
                    !hWall ||
                    hWall.prev?.y1 === hWall.next?.y2 ||
                    hWall.prev?.y2 === hWall.next?.y1
                ) {
                    inOut = inOut === 0 ? 1 : 0;
                    x = hWall ? hWall.x2 : x;
                }
            }
            if (inOut === 1) grid[y][x] = 1;
        }
    }
    return grid;
}

export function buildVisualizationData(points: Point[]) {
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    points.forEach(p => {
        minX = Math.min(minX, p.x);
        maxX = Math.max(maxX, p.x);
        minY = Math.min(minY, p.y);
        maxY = Math.max(maxY, p.y);
    });

    const { crossRef: xs, size: width } = compressCoordinates(points.map(p => p.x));
    const { crossRef: ys, size: height } = compressCoordinates(points.map(p => p.y));

    const cPoints = points.map(p => ({ x: xs.get(p.x) ?? 0, y: ys.get(p.y) ?? 0 }));

    const walls = buildWalls(cPoints);
    const outline = buildOutlineGrid(cPoints, xs, ys, width, height);
    const grid = fillGrid(outline, walls);

    return {
        points,
        walls,
        grid,
        minX,
        maxX,
        minY,
        maxY,
        xs,
        ys
    };
}
