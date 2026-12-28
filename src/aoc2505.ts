import { run } from 'aoc-copilot';

async function solve(inputs: string[], part: number) {

    const [freshRanges, ingredients] = inputs
        .join('\n').split('\n\n').map(row => row.split('\n')
            .map(range => range.includes('-')
                ? range.split('-').map(Number)
                : parseInt(range))
        ) as [[number, number][], number[]];

    let freshCount = 0;
    if (part === 1) {
        // Part 1: Count the fresh ingredients (occur in a fresh range)
        freshCount = ingredients.reduce((totalFresh, ingredient) => {
            return totalFresh += (freshRanges.some(([low, high]) =>
                low <= ingredient && high >= ingredient) ? 1 : 0
            );
        }, 0);
    } else {
        // Part 2: Count the total possible fresh ingredients from all ranges
        freshCount = freshRanges
            .toSorted((a, b) => a[0] - b[0])
            .reduce(({ prevHigh, count }, [low, high]) => {
                return {
                    prevHigh: Math.max(prevHigh, high), // Previous range may overlap partially or wholly
                    count: count + (prevHigh > high
                        ? 0                             // Wholly overlapped by previous: no new IDs
                        : low > prevHigh
                            ? high - low + 1            // No overlap: count all IDs (don't forget to add 1)
                            : high - prevHigh           // Partial overlap: count the new IDs
                    )
                };
            }, { prevHigh: 0, count: 0 }).count;
    }

    return freshCount;
}

run(__filename, solve);