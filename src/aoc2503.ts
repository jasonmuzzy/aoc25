import { run } from 'aoc-copilot';

async function solve(inputs: string[], part: number) {

    let totalJolts = 0;
    for (let bank of inputs) {
        const batteries = bank.split('').map(Number);
        let jolts = '';
        // Find the largest number in a sliding window that guarantees we wind up with a 2 or 12 digit number
        for (let start = 0, end = bank.length - (part === 1 ? 1 : 11); jolts.length < (part === 1 ? 2 : 12); ) {
            const max = Math.max(...batteries.slice(start, end));
            const maxIndex = batteries.slice(start, end).indexOf(max);
            jolts += bank.substring(start + maxIndex, start + maxIndex + 1);

            start += maxIndex + 1;
            if (end < bank.length) {
                end++
            }
        }
        totalJolts += parseInt(jolts);
    }

    return totalJolts;
}

run(__filename, solve);