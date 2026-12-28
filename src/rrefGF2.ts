
export type RrefGF2Result = {
  feasible: boolean;
  rows: number[];                // coefficient masks in RREF
  rhs: Array<0 | 1>;             // RHS bits aligned with rows
  pivotColForRow: number[];      // pivot column index per row, -1 for zero row
  pivotRowForCol: number[];      // pivot row index per column, -1 if free column
  freeCols: number[];            // list of free variable columns
  rank: number;
};

/** Return 0/1 for bit at position `col` in `mask`. */
function bitAt(mask: number, col: number): 0 | 1 {
  return (((mask >> col) & 1) === 1 ? 1 : 0) as 0 | 1;
}

/**
 * Compute RREF of a GF(2) linear system using Gauss–Jordan elimination.
 *
 * rows[i] is a bitmask over nVars columns.
 * rhs[i] is the RHS bit (0/1).
 *
 * All row operations are XOR (addition mod 2).
 */
export function rrefGF2(
  rows: number[],
  rhs: Array<0 | 1>,
  nVars: number
): RrefGF2Result {
  const m = rows.length;

  // Work on copies
  const A = rows.slice();
  const b = rhs.slice();

  const pivotColForRow = new Array<number>(m).fill(-1);
  const pivotRowForCol = new Array<number>(nVars).fill(-1);

  let pivotRow = 0;

  // For each column, try to create a pivot
  for (let col = 0; col < nVars && pivotRow < m; col++) {
    // Find a row at/under pivotRow that has a 1 in this col
    let sel = -1;
    for (let r = pivotRow; r < m; r++) {
      if (bitAt(A[r], col) === 1) {
        sel = r;
        break;
      }
    }
    if (sel === -1) continue; // no pivot in this column

    // Swap selected row into pivotRow
    if (sel !== pivotRow) {
      [A[sel], A[pivotRow]] = [A[pivotRow], A[sel]];
      [b[sel], b[pivotRow]] = [b[pivotRow], b[sel]];
    }

    // Record pivot
    pivotColForRow[pivotRow] = col;
    pivotRowForCol[col] = pivotRow;

    // Eliminate this column from all other rows (Gauss–Jordan => both above and below)
    for (let r = 0; r < m; r++) {
      if (r === pivotRow) continue;
      if (bitAt(A[r], col) === 1) {
        A[r] ^= A[pivotRow];
        b[r] = (b[r] ^ b[pivotRow]) as 0 | 1;
      }
    }

    pivotRow++;
  }

  // Check for inconsistency: 0 ... 0 | 1
  for (let r = 0; r < m; r++) {
    if (A[r] === 0 && b[r] === 1) {
      return {
        feasible: false,
        rows: A,
        rhs: b,
        pivotColForRow,
        pivotRowForCol,
        freeCols: [],
        rank: 0,
      };
    }
  }

  // Compute rank = number of pivot rows
  const rank = pivotColForRow.filter((c) => c >= 0).length;

  // Identify free columns
  const freeCols: number[] = [];
  for (let col = 0; col < nVars; col++) {
    if (pivotRowForCol[col] === -1) freeCols.push(col);
  }

  return {
    feasible: true,
    rows: A,
    rhs: b,
    pivotColForRow,
    pivotRowForCol,
    freeCols,
    rank,
  };
}

export function maskToRow(mask: number, nVars: number): number[] {
  const out = new Array<number>(nVars);
  for (let c = 0; c < nVars; c++) out[c] = Number((mask >> c) & 1);
  return out;
}

export function printAugmented(rows: number[], rhs: Array<0 | 1>, nVars: number): void {
  for (let i = 0; i < rows.length; i++) {
    console.log(maskToRow(rows[i], nVars).join(" "), "|", rhs[i]);
  }
}
