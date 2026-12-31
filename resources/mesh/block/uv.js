/**
 * @typedef {[number, number]} TileCoord
 */

/**
 * @typedef {[number, number, number, number, number, number, number, number]} FaceUV
 */

/**
 * @typedef {Object} BlockUV
 * @property {FaceUV} top
 * @property {FaceUV} bottom
 * @property {FaceUV} front
 * @property {FaceUV} back
 * @property {FaceUV} right
 * @property {FaceUV} left
 */

const BLOCK_ATLAS_SIZE = 128;
const BLOCK_TILE_SIZE = 8 / BLOCK_ATLAS_SIZE;
const MARGIN = 1 / BLOCK_ATLAS_SIZE;

/**
 * @param {TileCoord} pos
 * @returns {FaceUV}
 */
function getFaceUV([x, y]) {
    const u0 = x * (BLOCK_TILE_SIZE + 2 * MARGIN) + MARGIN;
    const u1 = (x + 1) * (BLOCK_TILE_SIZE + 2 * MARGIN) - MARGIN;
    const v0 = y * (BLOCK_TILE_SIZE + 2 * MARGIN) + MARGIN;
    const v1 = (y + 1) * (BLOCK_TILE_SIZE + 2 * MARGIN) - MARGIN;

    return [
        u0, v1,
        u1, v1,
        u1, v0,
        u0, v0
    ];
}

/**
 * @param {object} faces
 * @param {TileCoord} faces.top
 * @param {TileCoord} [faces.bottom=faces.top]
 * @param {TileCoord} [faces.front=faces.top]
 * @param {TileCoord} [faces.back=faces.front]
 * @param {TileCoord} [faces.right=faces.back]
 * @param {TileCoord} [faces.left=faces.right]
 * @returns {BlockUV}
 */
function createBlockUV({ top, bottom = top, front = top, back = front, right = back, left = right }) {
    return {
        "top": getFaceUV(top),
        "bottom": getFaceUV(bottom),
        "front": getFaceUV(front),
        "back": getFaceUV(back),
        "right": getFaceUV(right),
        "left": getFaceUV(left)
    };
}

/**
 * @type {Map<number, BlockUV>}
 */
export const BLOCK_UVS = new Map([
    [1, createBlockUV({ top: [2, 0] })],
    [2, createBlockUV({ top: [0, 0], bottom: [2, 0], front: [1, 0] })],
    [3, createBlockUV({ top: [3, 0] })],
    [4, createBlockUV({ top: [4, 0] })],
    [5, createBlockUV({ top: [5, 0] })],
    [6, createBlockUV({ top: [6, 0] })],
    [7, createBlockUV({ top: [7, 0] })],
    [8, createBlockUV({ top: [8, 0], front: [9, 0] })]
]);