import { run } from 'aoc-copilot';

async function solve(inputs: string[], part: number) {

    let repeats = 0;
    for (let range of inputs[0].split(',')) {

        const [min, max] = range.split('-').map(n => parseInt(n));
        for (let num = min; num <= max; num++) {

            const numc = num.toString();
            if (part === 1 &&
                numc.length % 2 == 0 && // Only even lengths can repeat
                numc.substring(0, numc.length / 2) === numc.substring(numc.length / 2)
            ) {
                repeats += num;
            } else if (part === 2) {
                for (let len = 1; len <= numc.length / 2; len++) { // Break into increasing length pieces
                    const piece = numc.substring(0, len);
                    if (numc.length % piece.length === 0 && // Num length must be a multiple of piece length
                        piece.repeat(numc.length / piece.length) === numc // Piece pattern repeated x times matches number
                    ) {
                        repeats += num;
                        break; // Stop so we don't double count e.g. 1111 for both 1 and 11
                    }
                }
            }
        }

    }

    return repeats;
}

run(__filename, solve);