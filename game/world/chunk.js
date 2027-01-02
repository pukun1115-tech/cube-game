import { clamp } from "@/utils/utils.js";
import { CHUNK_SIZE_X, CHUNK_SIZE_Y, CHUNK_SIZE_Z, SEA_LEVEL } from "@/config.js";
/** @import { PerlinNoise } from "@/utils/perlin_noise" */;

export default class Chunk {
    /**
     * @param {number} x
     * @param {number} z
     */
    constructor(x, z) {
        this.shouldRegenerateOpaqueMesh = true;
        this.shouldRegenerateTransparentMesh = true;
        this.removed = false;
        this.x = x;
        this.z = z;
        this.map = this.initMap();
    }

    initMap() {
        return Array.from({ length: CHUNK_SIZE_X }, () => {
            return Array.from({ length: CHUNK_SIZE_Y }, () => {
                return Array.from({ length: CHUNK_SIZE_Z }, () => {
                    return 0;
                });
            });
        });
    }

    /**
     * @param {number} x
     * @param {number} y
     * @param {number} z
     */
    static isWithinBounds(x, y, z) {
        return (
            Number.isInteger(x) && Number.isInteger(y) && Number.isInteger(z) &&
            x >= 0 && y >= 0 && z >= 0 &&
            x < CHUNK_SIZE_X && y < CHUNK_SIZE_Y && z < CHUNK_SIZE_Z
        );
    }

    /**
     * @param {number} x
     * @param {number} y
     * @param {number} z
     * @returns {number}
     */
    getBlockId(x, y, z) {
        if (!Chunk.isWithinBounds(x, y, z)) {
            throw new RangeError(`Block coordinates out of bounds: (${x}, ${y}, ${z})`);
        }
        return this.map[x][y][z];
    }

    /**
     * @param {number} x
     * @param {number} y
     * @param {number} z
     * @param {number} id
     */
    setBlock(x, y, z, id) {
        if (!Chunk.isWithinBounds(x, y, z)) {
            throw new RangeError(`Block coordinates out of bounds: (${x}, ${y}, ${z})`);
        }
        if (y === 0 && id !== 4) {
            return;
        }
        this.map[x][y][z] = id;
    }

    /**
     * @param {number} x
     * @param {number} y
     * @param {number} z
     */
    isAir(x, y, z) {
        if (!Chunk.isWithinBounds(x, y, z)) {
            return true;
        }
        return (this.map[x][y][z] === 0);
    }

    /**
     * @param {PerlinNoise} pn
     * @param {number} scale
     */
    generateTerrain(pn, scale) {
        this.map = this.initMap();
        for (let x = 0; x < CHUNK_SIZE_X; x++) {
            for (let z = 0; z < CHUNK_SIZE_Z; z++) {
                const wx = this.x * CHUNK_SIZE_X + x;
                const wz = this.z * CHUNK_SIZE_Z + z;
                const stoneHeight = clamp((SEA_LEVEL + Math.floor(pn.fbm(wx * scale, wz * scale, 0, 4, 0.4, 2.5) * 64) + 8), 0, CHUNK_SIZE_Y - 1);
                for (let y = 0; y <= stoneHeight; y++) {
                    this.setBlock(x, y, z, 3);
                }
                if (stoneHeight >= SEA_LEVEL - 8 && stoneHeight < SEA_LEVEL + 32) {
                    const isSand = stoneHeight <= SEA_LEVEL + 2;
                    if (isSand) {
                        for (let y = stoneHeight - 2; y <= stoneHeight; y++) {
                            if (Chunk.isWithinBounds(x, y, z)) {
                                this.setBlock(x, y, z, 5);
                            }
                        }
                    } else {
                        for (let y = stoneHeight - 2; y <= stoneHeight - 1; y++) {
                            if (Chunk.isWithinBounds(x, y, z)) {
                                this.setBlock(x, y, z, 1);
                            }
                        }
                        this.setBlock(x, stoneHeight, z, 2);
                    }
                }
                const isSea = stoneHeight <= SEA_LEVEL;
                if (isSea) {
                    for (let y = stoneHeight + 1; y <= SEA_LEVEL; y++) {
                        this.setBlock(x, y, z, 6);
                    }
                }
                this.setBlock(x, 0, z, 4);
            }
        }
    }
}