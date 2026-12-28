import { run } from 'aoc-copilot';
import * as yalps from 'yalps';

// Vectors: ordered list of numbers (represented as number arrays)
// Hamming weight: number of non-zero elements in a vector (including 1-bits in a binary number)
// Minimum Hamming weight: finding the solution with the fewest non-zero entries

export function bitAt(num: number, pos: number, nVars: number) {
    return ((num >> nVars - pos - 1) & 1) === 1 ? 1 : 0;
}

// Bit counting algorithm (Brian Kernighan)
export function countSetBits(n: number) {
    let count = 0;
    while (n !== 0) {
        n &= n - 1;  // Clear the lowest set bit
        count++;
    }
    return count;
}

/**
 * Get matrix in reduced row echelon form (RREF) over Galois Field of order 2 (GF(2)) (binary field)
 * @param lhs Array where each element is a row of the coefficient matrix encoded as bits
 * @param rhs Array where each element is the constant term for the corresponding row encoded as bits
 * @param nVars Number of variables in the system
 * @returns Object containing:
 *  - lhs: Reduced coefficient matrix rows
 *  - rhs: Reduced constant terms
 *  - pivotCols: Column indices containing pivots
 *  - freeCols: Column indices of free variables
 */
export function getRrefBinary(lhs: number[], rhs: number[], nVars: number) {

    const result = {
        lhs: [...lhs],
        rhs: [...rhs],
        rowPivots: [] as number[],
        freeCols: [] as number[],
    };

    for (let pivot = 0, row = 0; pivot < nVars; pivot++) {
        if (bitAt(result.lhs[row], pivot, nVars) === 0) {
            for (let otherRow = row + 1; otherRow < result.lhs.length; otherRow++) { // Look for row to swap
                if (bitAt(result.lhs[otherRow], pivot, nVars) === 1) {
                    [result.lhs[row], result.lhs[otherRow]] = [result.lhs[otherRow], result.lhs[row]]; // Swap
                    [result.rhs[row], result.rhs[otherRow]] = [result.rhs[otherRow], result.rhs[row]];
                    break;
                }
            }
        }
        if (bitAt(result.lhs[row], pivot, nVars) === 1) { // Pivot found
            for (let j = 0; j < result.lhs.length; j++) { // Zero out other rows that have a 1 at this pivot
                if (j === row) continue;
                if (bitAt(result.lhs[j], pivot, nVars) === 1) {
                    result.lhs[j] ^= result.lhs[row];
                    result.rhs[j] ^= result.rhs[row];
                }
            }
            result.rowPivots[row] = pivot;
            row++;
        } else { // No pivot found
            result.freeCols.push(pivot); // Free column
        }
    }

    return result;
}

export function getMinWeightSolutionsBinary(lhs: number[], rhs: number[], nVars: number, rowPivots: number[], freeCols: number[]) {

    let minWeight = Infinity;
    let solutions: number[] = [];

    for (let freeBits = 0; freeBits < 2 ** freeCols.length; freeBits++) { // All combos of free columns
        let bits = freeCols.reduce((bits, col, i) => bits | (freeBits >> i & 1) << nVars - col - 1, 0);
        for (let i = 0; i < rowPivots.length; i++) {
            let rowBits = 0;
            for (let j = 0; j < freeCols.length; j++) {
                if (bitAt(lhs[i], freeCols[j], nVars) === 1) { // The free column is included in the row
                    const freeBit = bits & (1 << nVars - freeCols[j] - 1);
                    rowBits |= freeBit;
                }
            }
            bits |= ((countSetBits(rowBits) + rhs[i]) & 1) << nVars - rowPivots[i] - 1;
        }
        const bitCount = countSetBits(bits);
        if (bitCount < minWeight) {
            minWeight = bitCount;
            solutions = [bits];
        } else if (bitCount === minWeight) {
            solutions.push(bits);
        }
    }

    return { minWeight, solutions };

}

async function solve(inputs: string[], part: number) {

    interface Machine {
        lights: number[],
        buttons: number[][],
        joltage: number[]
    }

    const regex = /(\[)(?<lights>.*)(]) (?<buttons>\(.*\)) ({)(?<joltage>.*)(})/;
    const machines: Machine[] = inputs.map(input => {
        const match = regex.exec(input);
        return {
            lights: match?.groups?.lights?.split('').map(l => l === '#' ? 1 : 0) ?? [],
            buttons: match?.groups?.buttons?.split(' ').map(group => group.match(/\d+/g)?.map(Number) ?? []) ?? [],
            joltage: [...match?.groups?.joltage?.match(/\d+/g)?.map(Number) ?? []],
        };
    });

    let totalPresses = 0;
    for (const machine of machines) {
        let minTotal = 0;
        if (part === 1) {
            const lhs = machine.lights.map((_, light) => machine.buttons.reduce((mask, button, i, a) => mask | (button.includes(light) ? (1 << a.length - i - 1) : 0), 0));
            const rref = getRrefBinary(lhs, machine.lights, machine.buttons.length);
            ({ minWeight: minTotal } = getMinWeightSolutionsBinary(rref.lhs, rref.rhs, machine.buttons.length, rref.rowPivots, rref.freeCols));
        } else {
            const A = machine.joltage.map((_, joltage) =>
                machine.buttons.map(button => button.includes(joltage) ? 1 : 0)
            );
            ({ minTotal } = solveMinPressesYalps(A, machine.joltage));
        }
        totalPresses += minTotal;

    }

    return totalPresses;

}

/**
 * Minimize total button presses subject to A x = b, x >= 0, x integer.
 *
 * @param A Incidence matrix: rows = joltages, cols = buttons (A[i][j] ∈ {0,1})
 * @param b Target joltages
 */
function solveMinPressesYalps(
    A: number[][],
    b: number[]
): { minTotal: number; presses: Record<string, number> } {
    const m = A.length;             // # joltages
    const n = A[0]?.length ?? 0;    // # buttons
    if (m === 0 || n === 0) throw new Error("A must be non-empty");
    if (b.length !== m) throw new Error("b must have one entry per circuit");

    const vars: Record<string, Record<string, number>> = {};
    const ints: string[] = [];
    const constraints: Record<string, ReturnType<typeof yalps.equalTo> | { min?: number; max?: number }> = {};

    // Names
    const rows = Array.from({ length: m }, (_, i) => `c${i}`);
    const cols = Array.from({ length: n }, (_, j) => `x${j}`);

    // Ax = b constraints (one equality per circuit)
    for (let i = 0; i < m; i++) {
        constraints[rows[i]] = yalps.equalTo(b[i]);
    }

    // Variables and objective coefficient = 1 (on the synthetic "total" row)
    for (let j = 0; j < n; j++) {
        const vname = cols[j];
        vars[vname] = {};
        ints.push(vname); // integer variable

        for (let i = 0; i < m; i++) {
            const rname = rows[i];
            const a_ij = A[i][j];
            if (a_ij !== 0) vars[vname][rname] = a_ij;
        }
        vars[vname]["total"] = 1; // contributes 1 to objective
    }

    const model: yalps.Model<string, string> = {
        direction: "minimize",
        objective: "total",
        constraints,
        variables: vars,
        integers: ints,
    };

    const sol = yalps.solve(model);

    if (sol.status !== "optimal") {
        throw new Error(`No optimal solution found (status=${sol.status})`);
    }

    const presses: Record<string, number> = {};
    for (const [name, value] of sol.variables) {
        presses[name] = Math.round(value);
    }
    return { minTotal: Math.round(sol.result), presses };

}

run(__filename, solve);