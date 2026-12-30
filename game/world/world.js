import Chunk from "./chunk.js";

/**
 * @param {number} x
 * @param {number} z
 * @returns {string}
 */
export function getChunkKey(x, z) {
    return `${x}_${z}`;
}

/**
 * @param {string} key
 * @returns {{ x:number, z:number }}
 */
export function parseChunkKey(key) {
    const [sx, sz] = key.split("_");
    return {
        x: Number(sx),
        z: Number(sz)
    }
}

/**
 * @type {Map<string, Chunk>}
 */
const chunks = new Map();
for (let i = -6; i <= 6; i++) {
    for (let j = -6; j <= 6; j++) {
        chunks.set(getChunkKey(i, j), new Chunk(i, j));
    }
}
export function getChunks() {
    return chunks;
}