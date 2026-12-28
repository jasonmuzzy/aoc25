
type MinWeightResult = {
  bestWeight: number;
  bestSolutions: number[]; // each solution as a bitmask of variables set to 1
};

function popcountnumber(x: number) {
  let count = 0;
  while (x !== 0) {
    x &= x - 1;
    count++;
  }
  return count;
}

// parity (sum mod 2) of set bits in x
function paritynumber(x: number): 0 | 1 {
  return (popcountnumber(x) & 1) as 0 | 1;
}

/**
 * Min-weight solution for a GF(2) system already in RREF.
 *
 * Representation:
 * - Each row is a bitmask across nVars columns (bit j => coefficient of x_j is 1).
 * - rhs is 0/1 for each row.
 * - pivotColForRow[r] is the pivot column index for row r, or -1 if row is all zeros.
 *
 * Assumes the matrix is in RREF:
 * - pivot columns form an identity (one 1 per pivot column, zeros elsewhere)
 * - the pivot bit is set in its row
 */
export function minWeightFromRrefGF2(
  rows: number[],
  rhs: Array<0 | 1>,
  pivotColForRow: number[],
  nVars: number
): MinWeightResult {
  const m = rows.length;

  // Determine pivot columns
  const isPivot = new Array<boolean>(nVars).fill(false);
  for (let r = 0; r < m; r++) {
    const pc = pivotColForRow[r];
    if (pc >= 0) isPivot[pc] = true;
  }

  // Free columns are those not pivots
  const freeCols: number[] = [];
  for (let c = 0; c < nVars; c++) {
    if (!isPivot[c]) freeCols.push(c);
  }
  const k = freeCols.length;

  // Precompute per-row mask in the "free-variable index space" [0..k-1]
  // rowFreeBits[r] has bit i set if row r includes free variable freeCols[i].
  const rowFreeBits: number[] = new Array<number>(m).fill(0);
  for (let r = 0; r < m; r++) {
    let bits = 0;
    for (let i = 0; i < k; i++) {
      const col = freeCols[i];
      if (((rows[r] >> col) & 1) === 1) {
        bits |= 1 << i;
      }
    }
    // In RREF, pivot bit is also present in the row, but that's fine;
    // we only stored the free-variable bits here.
    rowFreeBits[r] = bits;
  }

  let bestWeight = Number.POSITIVE_INFINITY;
  let bestSolutions: number[] = [];

  const total = 1 << k;

  for (let assign = 0; assign < total; assign++) {
    // Build solution mask in original variable space [0..nVars-1]
    let sol = 0;

    // Set free vars from assign bits
    for (let i = 0; i < k; i++) {
      if (((assign >> i) & 1) === 1) {
        sol |= 1 << freeCols[i];
      }
    }

    // Compute pivot variables from each pivot row:
    // pivot = rhs XOR parity(assign & rowFreeBits[r])
    for (let r = 0; r < m; r++) {
      const pc = pivotColForRow[r];
      if (pc < 0) continue;

      const p = paritynumber(assign & rowFreeBits[r]);
      const pivotVal = (rhs[r] ^ p) as 0 | 1;

      if (pivotVal === 1) {
        sol |= 1 << pc;
      } else {
        sol &= ~(1 << pc);
      }
    }

    const weight = popcountnumber(sol);

    if (weight < bestWeight) {
      bestWeight = weight;
      bestSolutions = [sol];
      if (bestWeight === 0) break; // can't do better
    } else if (weight === bestWeight) {
      bestSolutions.push(sol);
    }
  }

  return { bestWeight, bestSolutions };
}

/** Helper: convert a solution bitmask to a 0/1 array for readability. */
export function maskToBits(sol: number, nVars: number): number[] {
  const out = new Array<number>(nVars).fill(0);
  for (let i = 0; i < nVars; i++) {
    out[i] = Number((sol >> i) & 1);
  }
  return out;
}
