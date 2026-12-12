export function truncateToPrecision(num: number, precision: number) {
    if (precision < 0) {
        throw new Error("Precision must be a non-negative integer.");
    }

    if (precision === 0) {
        // Truncate to integer (remove decimal part)
        return Math.trunc(num).toString();
    }

    // Convert the number to a string
    const numStr = num.toString();
    const decimalIndex = numStr.indexOf('.');

    // If there's no decimal point, return the number with trailing zeros
    if (decimalIndex === -1) {
        return numStr + '.' + '0'.repeat(precision);
    }

    // Calculate the number of digits after the decimal point
    const currentPrecision = numStr.length - decimalIndex - 1;

    // If current precision is greater than or equal to the required precision
    if (currentPrecision >= precision) {
        return numStr.substring(0, decimalIndex + precision + 1); // Truncate the number
    } else {
        // If the current precision is less than the required precision, add trailing zeros
        return numStr + '0'.repeat(precision - currentPrecision);
    }
}

