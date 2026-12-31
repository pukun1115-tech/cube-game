import { createVbo, createIbo } from "./utils/gl.js";
import { CHUNK_SIZE_X, CHUNK_SIZE_Y, CHUNK_SIZE_Z } from "@/config.js";
import { getBlockAtWorld } from "@/game/world/world.js";
import { isOpaqueBlockId, isTransparentBlockId } from "@/resources/mesh/block/type.js";
import { BLOCK_UVS } from "@/resources/mesh/block/uv.js";
/** @import Chunk from "@/game/world/chunk.js" */

/**
 * @type {Array<{ dx: number, dy: number, dz: number, uv: "front" | "back" | "right" | "left" | "top" | "bottom", vertices: Array<[number, number, number]> }>}
 */
const faces = [
    { dx: 0, dy: 0, dz: 1, uv: "front", vertices: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]] },
    { dx: 0, dy: 0, dz: -1, uv: "back", vertices: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]] },
    { dx: 1, dy: 0, dz: 0, uv: "right", vertices: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]] },
    { dx: -1, dy: 0, dz: 0, uv: "left", vertices: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]] },
    { dx: 0, dy: 1, dz: 0, uv: "top", vertices: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]] },
    { dx: 0, dy: -1, dz: 0, uv: "bottom", vertices: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] }
];

/**
 * @param {WebGLRenderingContext} gl
 * @param {Map<string, Chunk>} chunks
 * @param {Chunk} c
 * @returns {{ indexCount: number, ibo: WebGLBuffer, positionVbo: WebGLBuffer, textureCoordVbo: WebGLBuffer } | null}
 */
export function generateChunkOpaqueMesh(gl, chunks, c) {
    let indexCount = 0;
    let idxOffset = 0;
    const pos = [];
    const texCoord = [];
    const idx = [];

    for (let x = 0; x < CHUNK_SIZE_X; x++) {
        for (let y = 0; y < CHUNK_SIZE_Y; y++) {
            for (let z = 0; z < CHUNK_SIZE_Z; z++) {
                const blockId = c.getBlockId(x, y, z);
                if (!isOpaqueBlockId(blockId)) {
                    continue;
                }

                const wx = c.x * CHUNK_SIZE_X + x;
                const wz = c.z * CHUNK_SIZE_Z + z;
                const blockUV = BLOCK_UVS.get(blockId);
                if (blockUV === undefined) {
                    throw new Error(`unknown block type: ${blockId}`);
                }

                for (const face of faces) {
                    const neighborId = getBlockAtWorld(wx + face.dx, y + face.dy, wz + face.dz);
                    const visible = !isOpaqueBlockId(neighborId);
                    if (!visible) {
                        continue;
                    }

                    for (const [vx, vy, vz] of face.vertices) {
                        pos.push(wx + vx, y + vy, wz + vz);
                    }
                    idx.push(
                        idxOffset + 0, idxOffset + 1, idxOffset + 2,
                        idxOffset + 0, idxOffset + 2, idxOffset + 3
                    );
                    texCoord.push(...blockUV[face.uv]);

                    idxOffset += 4;
                    indexCount += 6;
                }
            }
        }
    }

    const ibo = createIbo(gl, idx);
    const positionVbo = createVbo(gl, pos);
    const textureCoordVbo = createVbo(gl, texCoord);
    if (ibo === null || positionVbo === null || textureCoordVbo === null) {
        return null;
    }

    return { indexCount, ibo, positionVbo, textureCoordVbo };
}

/**
 * @param {WebGLRenderingContext} gl
 * @param {Map<string, Chunk>} chunks
 * @param {Chunk} c
 * @returns {{ indexCount: number, ibo: WebGLBuffer, positionVbo: WebGLBuffer, textureCoordVbo: WebGLBuffer } | null}
 */
export function generateChunkTransparentMesh(gl, chunks, c) {
    let indexCount = 0;
    let idxOffset = 0;
    const pos = [];
    const texCoord = [];
    const idx = [];

    for (let x = 0; x < CHUNK_SIZE_X; x++) {
        for (let y = 0; y < CHUNK_SIZE_Y; y++) {
            for (let z = 0; z < CHUNK_SIZE_Z; z++) {
                const blockId = c.getBlockId(x, y, z);
                if (blockId === 0 || !isTransparentBlockId(blockId)) {
                    continue;
                }

                const wx = c.x * CHUNK_SIZE_X + x;
                const wz = c.z * CHUNK_SIZE_Z + z;
                const blockUV = BLOCK_UVS.get(blockId);
                if (blockUV === undefined) {
                    throw new Error(`unknown block type: ${blockId}`);
                }

                for (const face of faces) {
                    const neighborId = getBlockAtWorld(wx + face.dx, y + face.dy, wz + face.dz);
                    const visible = neighborId === 0 || (isTransparentBlockId(neighborId) && blockId !== neighborId);
                    if (!visible) {
                        continue;
                    }

                    for (const [vx, vy, vz] of face.vertices) {
                        pos.push(wx + vx, y + vy, wz + vz);
                    }
                    idx.push(
                        idxOffset + 0, idxOffset + 1, idxOffset + 2,
                        idxOffset + 0, idxOffset + 2, idxOffset + 3
                    );
                    texCoord.push(...blockUV[face.uv]);

                    idxOffset += 4;
                    indexCount += 6;
                }
            }
        }
    }

    const ibo = createIbo(gl, idx);
    const positionVbo = createVbo(gl, pos);
    const textureCoordVbo = createVbo(gl, texCoord);
    if (ibo === null || positionVbo === null || textureCoordVbo === null) {
        return null;
    }

    return { indexCount, ibo, positionVbo, textureCoordVbo };
}