import { run } from 'aoc-copilot';

async function solve(inputs: string[], part: number) {

    let grandTotal = 0;
    const operators = inputs.pop()?.trim().split(/\s+/g);
    if (part === 1) {
        const numbers = inputs.map(row => row.trim().split(/\s+/g).map(Number));
        grandTotal = operators?.reduce((subTotal, operator, column) => {
            return subTotal + numbers.reduce((result, row) => {
                if (operator === '*') {
                    result *= row[column];
                } else {
                    result += row[column];
                }
                return result;
            }, operator === '*' ? 1 : 0);
        }, 0) ?? 0;
    } else {
        const digits = inputs.map(row => row.split(''));
        let operator = operators?.pop();
        let subTotal = operator === '*' ? 1 : 0;
        for (let x = digits[0].length - 1; x >= 0; x--) {
            let num = '';
            for (let y = 0; y < digits.length; y++) {
                num += digits[y][x];
            }
            if (num.trim() != '') {
                if (operator === '*') {
                    subTotal *= parseInt(num);
                } else {
                    subTotal += parseInt(num);
                }
            } else {
                grandTotal += subTotal;
                operator = operators?.pop();
                subTotal = operator === '*' ? 1 : 0;
            }
        }
        grandTotal += subTotal;
    }

    return grandTotal;
}

run(__filename, solve);