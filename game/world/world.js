import { PerlinNoise } from "@/utils/perlin_noise.js";
import {
    CHUNK_SIZE_X,
    CHUNK_SIZE_Y,
    CHUNK_SIZE_Z,
    CHUNK_LOAD_DISTANCE
} from "@/config.js";
import { getPlayer } from "../game.js";
import Chunk from "./chunk.js";

const urlParams = new URL(window.location.href).searchParams;

let pn = new PerlinNoise(urlParams.has("seed") ? Number(urlParams.get("seed")) : null);

export function getChunkKey(/** @type {number} */x, /** @type {number} */z) {
    return `${x}_${z}`;
}

export function parseChunkKey(/** @type {string} */key) {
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

                if (hash(wx, wz) >= chance) { continue; }

                const grassY = findGrassY(wx, wz);
                if (grassY < 0 || grassY >= CHUNK_SIZE_Y - 1) { continue; }
                if (getBlockAtWorld(wx, grassY + 1, wz) !== 0) { continue; }
                if (hasNearbyLog(wx, wz)) { continue; }
                plantTree(wx, grassY + 1, wz);
            }
        }
    }
}

let playerChunkPos = {
    x: NaN,
    z: NaN
};

export function updateChunks() {
    const player = getPlayer();
    const { x: cx, z: cz } = player.chunkPos;
    if (cx !== playerChunkPos.x && cz !== playerChunkPos.z) {
        playerChunkPos = player.chunkPos;
        for (const [key, c] of chunks) {
            const centerX = c.x + 0.5;
            const centerZ = c.z + 0.5;
            const distSquared = (centerX - cx) ** 2 + (centerZ - cz) ** 2;
            if (distSquared > (CHUNK_LOAD_DISTANCE ** 2)) {
                c.removed = true;
                chunks.delete(key);
            }
        }
        for (let tx = cx - CHUNK_LOAD_DISTANCE; tx <= cx + CHUNK_LOAD_DISTANCE; tx++) {
            for (let tz = cz - CHUNK_LOAD_DISTANCE; tz <= cz + CHUNK_LOAD_DISTANCE; tz++) {
                const centerX = tx + 0.5;
                const centerZ = tz + 0.5;
                const distSquared = (centerX - cx) ** 2 + (centerZ - cz) ** 2;
                if (distSquared <= (CHUNK_LOAD_DISTANCE ** 2)) {
                    const key = getChunkKey(tx, tz);
                    if (!chunks.has(key)) {
                        const c = new Chunk(tx, tz);
                        c.generateTerrain(pn, 0.005);
                        chunks.set(key, c);
                    }
                }
            }
        }
        generateTrees();
    }
}

updateChunks();
