/** @type {Map<number, string>} */
export const BLOCK_TYPES = new Map([
    [0, "air"],
    [1, "dirt"],
    [2, "grass_block"],
    [3, "stone"],
    [4, "bedrock"],
    [5, "sand"],
    [6, "water"],
    [7, "leaves"],
    [8, "log"]
]);

/**
 * @param {number} id
 * @returns {boolean}
 */
export function isOpaqueBlockId(id) {
    return id !== 0 && id !== 6;
}

/**
 * @param {number} id
 * @returns {boolean}
 */
export function isTransparentBlockId(id) {
    return id === 6;
}