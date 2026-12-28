import { CHUNK_SIZE_X, CHUNK_SIZE_Y, CHUNK_SIZE_Z } from "../../config.js";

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

export class Chunk {
    /**
     * @param {number} x
     * @param {number} z
     */
    constructor(x, z) {
        this.x = x;
        this.z = z;
        this.map = Array.from({ length: CHUNK_SIZE_X }, () => {
            return Array.from({ length: CHUNK_SIZE_Y }, () => {
                return Array.from({ length: CHUNK_SIZE_Z }, () => {
                    return 0;
                });
            });
        });

        this.generateTerrain();
    }

    generateTerrain() {
        for (let x = 0; x < CHUNK_SIZE_X; x++) {
            for (let z = 0; z < CHUNK_SIZE_Z; z++) {
                for (let y = 0; y < CHUNK_SIZE_Y / 2; y++) {
                    this.map[x][y][z] = 2;
                }
            }
        }
    }

    /**
     * @param {number} x
     * @param {number} y
     * @param {number} z
     */
    isAir(x, y, z) {
        if (x < 0 || y < 0 || z < 0 || x >= CHUNK_SIZE_X || y >= CHUNK_SIZE_Y || z >= CHUNK_SIZE_Z) {
            return true;
        }
        return (this.map[x][y][z] === 0);
    }
}