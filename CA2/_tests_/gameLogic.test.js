import { calculatePairs, parseSizeString } from '../gameLogic.js';
//to test the gameLogic.js functions
describe('Game Logic Tests', () => {
    test('parseSizeString correctly parses "3 x 4"', () => {
        expect(parseSizeString("3 x 4")).toEqual({ rows: 3, cols: 4 });
    });
    test('parseSizeString correctly parses "4x3" (no spaces)', () => {
        expect(parseSizeString("4x3")).toEqual({ rows: 4, cols: 3 });
    });
    test('parseSizeString throws an error on invalid format', () => {
        expect(() => parseSizeString("3 by 4")).toThrow("Invalid size format.");
    });
    test('calculatePairs correctly halves the grid area', () => {
        expect(calculatePairs(3, 4)).toBe(6);
    });
    test('calculatePairs throws an error on odd total cards', () => {
        expect(() => calculatePairs(3, 3)).toThrow("Total cards must be even.");
    });
});