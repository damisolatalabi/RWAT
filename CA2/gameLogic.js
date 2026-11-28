/**
 * Calculates the number of pairs needed for a board of a given size.
 */
export function calculatePairs(rows, cols) {
    if ((rows * cols) % 2 !== 0) {
        throw new Error("Total cards must be even.");
    }
    return (rows * cols) / 2;
}

/**
 * Validates and parses a size string like "3 x 4" or "3x4".
 */
export function parseSizeString(sizeStr) {
    const match = sizeStr.trim().match(/^(\d+)\s*[xX]\s*(\d+)$/);
    if (!match) {
        throw new Error("Invalid size format.");
    }
    return {
        rows: parseInt(match[1], 10),
        cols: parseInt(match[2], 10)
    };
}