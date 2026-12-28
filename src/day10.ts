import { rrefGF2, printAugmented } from "./rrefGF2";
import { minWeightFromRrefGF2, maskToBits } from "./minWeight";

const nVars = 6;
const a = 0, b = 1, c = 2, d = 3, e = 4, f = 5;

function maskOf(...cols: number[]) {
  let m = 0;
  for (const col of cols) m |= 1 << col;
  return m;
}

const rows = [
  maskOf(a, b, d), // 1 1 0 1 0 0   a ⊕ d ⊕ f = 1
  maskOf(e, f),    // 0 0 0 0 1 1   e ⊕ f = 0
  maskOf(b, f),    // 0 1 0 0 0 1   b ⊕ f = 1
  maskOf(c, d, e), // 0 0 1 1 1 0   c ⊕ d ⊕ f = 1
];

const rhs: Array<0 | 1> = [0, 1, 1, 0];

const rref = rrefGF2(rows, rhs, nVars);
console.log("feasible:", rref.feasible, "rank:", rref.rank, "freeCols:", rref.freeCols);
printAugmented(rref.rows, rref.rhs, nVars);
console.log("pivotColForRow:", rref.pivotColForRow);

const res = minWeightFromRrefGF2(rref.rows, rref.rhs, rref.pivotColForRow, nVars);

console.log("bestWeight:", res.bestWeight);
for (const solMask of res.bestSolutions) {
  // [a,b,c,d,e,f]
  console.log(maskToBits(solMask, nVars));
}
