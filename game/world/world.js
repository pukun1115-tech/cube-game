import { CHUNK_SIZE_X, CHUNK_SIZE_Y, CHUNK_SIZE_Z } from "@/config.js";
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
 * @returns {{ x: number, z: number }}
 */
export function parseChunkKey(key) {
    const [sx, sz] = key.split("_");
    return { x: Number(sx), z: Number(sz) };
}

/**
 * @type {Map<string, Chunk>}
 */
const chunks = new Map();

for (let i = -12; i <= 12; i++) {
    for (let j = -12; j <= 12; j++) {
        chunks.set(getChunkKey(i, j), new Chunk(i, j));
    }
}
for (const c of chunks.values()) {
    c.generateTerrain();
}

export function getChunks() {
    return chunks;
}

/**
 * @param {number} wx
 * @param {number} wy
 * @param {number} wz
 * @returns {number}
 */
export function getBlockAtWorld(wx, wy, wz) {
    if (wy === -1 || wy === CHUNK_SIZE_Y) {
        return 0;
    }
    const cx = Math.floor(wx / CHUNK_SIZE_X);
    const cz = Math.floor(wz / CHUNK_SIZE_Z);
    const c = chunks.get(getChunkKey(cx, cz));
    if (c === undefined) {
        return 0;
    }
    const lx = wx - cx * CHUNK_SIZE_X;
    const lz = wz - cz * CHUNK_SIZE_Z;
    return c.getBlockId(lx, wy, lz);
}