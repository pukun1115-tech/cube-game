import { PerlinNoise } from "@/utils/perlin_noise.js";
import { CHUNK_SIZE_X, CHUNK_SIZE_Y, CHUNK_SIZE_Z } from "@/config.js";
import Chunk from "./chunk.js";

const seedInputEl = /** @type {HTMLInputElement} */(document.getElementById("seed-input"));
const seedOutputEl = /** @type {HTMLOutputElement} */(document.getElementById("seed-output"));

let seed = Number(seedInputEl.value);

let pn = new PerlinNoise(seed);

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
    if (wy < 0 || wy >= CHUNK_SIZE_Y) {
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

/**
 * @param {number} wx
 * @param {number} wy
 * @param {number} wz
 * @param {number} id
 * @returns {boolean}
 */
export function setBlockAtWorld(wx, wy, wz, id) {
    if (wy < 0 || wy >= CHUNK_SIZE_Y) {
        return false;
    }

    const cx = Math.floor(wx / CHUNK_SIZE_X);
    const cz = Math.floor(wz / CHUNK_SIZE_Z);
    const c = chunks.get(getChunkKey(cx, cz));
    if (c === undefined) {
        return false;
    }

    const lx = wx - cx * CHUNK_SIZE_X;
    const lz = wz - cz * CHUNK_SIZE_Z;
    c.setBlock(lx, wy, lz, id);
    return true;
}

/**
 * @type {Array<[number, number, number, number]>}
 */
const TREEBLOCKS = [
    [0, 0, 0, 8],
    [0, 1, 0, 8],
    [0, 2, 0, 8],
    [-1, 2, 0, 7],
    [-1, 2, 1, 7],
    [0, 2, 1, 7],
    [1, 2, 1, 7],
    [1, 2, 0, 7],
    [1, 2, -1, 7],
    [0, 2, -1, 7],
    [-1, 2, -1, 7],
    [0, 3, 0, 8],
    [0, 3, -1, 7],
    [1, 3, 0, 7],
    [-1, 3, 0, 7],
    [0, 3, 1, 7],
    [0, 4, 0, 7]
];

/**
 * @param {number} wx
 * @param {number} wy
 * @param {number} wz
 */
function plantTree(wx, wy, wz) {
    for (const [dx, dy, dz, id] of TREEBLOCKS) {
        if (getBlockAtWorld(wx + dx, wy + dy, wz + dz) !== 0) {
            continue;
        }
        setBlockAtWorld(wx + dx, wy + dy, wz + dz, id);
    }
}

/**
 * @param {number} wx
 * @param {number} wz
 * @returns {number | -1}
 */
function findGrassY(wx, wz) {
    for (let y = CHUNK_SIZE_Y - 1; y >= 1; y--) {
        if (
            getBlockAtWorld(wx, y, wz) === 2
        ) {
            return y;
        }
    }
    return -1;
}

/**
 * @param {number} x
 * @param {number} z
 * @returns {number}
 */
function hash(x, z) {
    let h = Math.imul(x, 374761393) ^ Math.imul(z, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
}

/**
 * @param {number} wx
 * @param {number} wz
 * @returns {boolean}
 */
function hasNearbyLog(wx, wz) {
    for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
            if (dx === 0 && dz === 0) { continue; }

            for (let y = 0; y < CHUNK_SIZE_Y; y++) {
                if (getBlockAtWorld(wx + dx, y, wz + dz) === 8) {
                    return true;
                }
            }
        }
    }
    return false;
}

function generateTrees() {
    for (const c of chunks.values()) {
        for (let x = 0; x < CHUNK_SIZE_X; x++) {
            for (let z = 0; z < CHUNK_SIZE_Z; z++) {
                const wx = c.x * CHUNK_SIZE_X + x;
                const wz = c.z * CHUNK_SIZE_Z + z;

                const density = (pn.fbm(wx * 0.02 + 0.012, wz * 0.02 + 0.034) + 1) / 2;
                const chance = 0.005 + density * 0.02;

                if (hash(wx, wz) >= chance) continue;

                const grassY = findGrassY(wx, wz);
                if (grassY < 0 || grassY >= CHUNK_SIZE_Y - 1) { continue; }
                if (getBlockAtWorld(wx, grassY + 1, wz) !== 0) { continue; }
                if (hasNearbyLog(wx, wz)) { continue; }
                plantTree(wx, grassY + 1, wz);
            }
        }
    }
}

seedInputEl.addEventListener("change", () => {
    seedOutputEl.value = seedInputEl.value;
    pn = new PerlinNoise(Number(seedInputEl.value));
    for (const c of chunks.values()) {
        c.generateTerrain(pn, 0.01);
        c.shouldRegenerateOpaqueMesh = true;
        c.shouldRegenerateTransparentMesh = true;
    }
    generateTrees();
});

for (let i = -4; i <= 12; i++) {
    for (let j = -4; j <= 12; j++) {
        chunks.set(getChunkKey(i, j), new Chunk(i, j));
    }
}
for (const c of chunks.values()) {
    c.generateTerrain(pn, 0.01);
}
generateTrees();
