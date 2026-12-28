import { Chunk, getChunkKey } from "./chunk.js";

/**
 * @type {Map<string, Chunk>}
 */
const chunks = new Map();
for (let i = -4; i <= 4; i++) {
    for (let j = -4; j <= 4; j++) {
        chunks.set(getChunkKey(i, j), new Chunk(i, j));
    }
}
export function getChunks() {
    return chunks;
}