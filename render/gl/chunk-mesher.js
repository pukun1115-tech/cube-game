import { createVbo, createIbo } from "./utils/gl.js";
import { CHUNK_SIZE_X, CHUNK_SIZE_Y, CHUNK_SIZE_Z } from "@/config.js";
import { BLOCK_UVS } from "@/resources/mesh/block/uv.js";
/** @import { Chunk } from "@/game/world/chunk.js" */

/**
 * @param {WebGLRenderingContext} gl
 * @param {Chunk} c
 * @returns {{ indexCount: number,ibo: WebGLBuffer,positionVbo: WebGLBuffer,textureCoordVbo: WebGLBuffer } | null}
 */
export function generateChunkMesh(gl, c) {
    let indexCount = 0;
    let idxOffset = 0;
    /** @type {Array<number>} */
    let pos = [];
    /** @type {Array<number>} */
    let texCoord = [];
    /** @type {Array<number>} */
    let idx = [];

    for (let x = 0; x < CHUNK_SIZE_X; x++) {
        for (let y = 0; y < CHUNK_SIZE_Y; y++) {
            for (let z = 0; z < CHUNK_SIZE_Z; z++) {
                if (c.isAir(x, y, z)) {
                    continue;
                }
                const wx = c.x * CHUNK_SIZE_X + x;
                const wz = c.z * CHUNK_SIZE_Z + z;

                const blockId = c.map[x][y][z];
                const blockUV = BLOCK_UVS.get(blockId);
                if (blockUV === undefined) {
                    throw new Error(`unknown block type: ${blockId}`);
                }

                if (c.isAir(x, y, z + 1)) {
                    pos.push(wx, y, wz + 1);
                    pos.push(wx + 1, y, wz + 1);
                    pos.push(wx + 1, y + 1, wz + 1);
                    pos.push(wx, y + 1, wz + 1);

                    idx.push(idxOffset + 0, idxOffset + 1, idxOffset + 2);
                    idx.push(idxOffset + 0, idxOffset + 2, idxOffset + 3);
                    idxOffset += 4;
                    indexCount += 6;

                    texCoord.push(...blockUV.front);
                }

                if (c.isAir(x, y, z - 1)) {
                    pos.push(wx + 1, y, wz
                    );
                    pos.push(wx, y, wz
                    );
                    pos.push(wx, y + 1, wz
                    );
                    pos.push(wx + 1, y + 1, wz
                    );

                    idx.push(idxOffset + 0, idxOffset + 1, idxOffset + 2);
                    idx.push(idxOffset + 0, idxOffset + 2, idxOffset + 3);
                    idxOffset += 4;
                    indexCount += 6;

                    texCoord.push(...blockUV.back);
                }

                if (c.isAir(x + 1, y, z)) {
                    pos.push(wx + 1, y, wz + 1);
                    pos.push(wx + 1, y, wz
                    );
                    pos.push(wx + 1, y + 1, wz
                    );
                    pos.push(wx + 1, y + 1, wz + 1);

                    idx.push(idxOffset + 0, idxOffset + 1, idxOffset + 2);
                    idx.push(idxOffset + 0, idxOffset + 2, idxOffset + 3);
                    idxOffset += 4;
                    indexCount += 6;

                    texCoord.push(...blockUV.right);
                }

                if (c.isAir(x - 1, y, z)) {
                    pos.push(wx, y, wz
                    );
                    pos.push(wx, y, wz + 1);
                    pos.push(wx, y + 1, wz + 1);
                    pos.push(wx, y + 1, wz
                    );

                    idx.push(idxOffset + 0, idxOffset + 1, idxOffset + 2);
                    idx.push(idxOffset + 0, idxOffset + 2, idxOffset + 3);
                    idxOffset += 4;
                    indexCount += 6;

                    texCoord.push(...blockUV.left);
                }

                if (c.isAir(x, y + 1, z)) {
                    pos.push(wx, y + 1, wz + 1);
                    pos.push(wx + 1, y + 1, wz + 1);
                    pos.push(wx + 1, y + 1, wz
                    );
                    pos.push(wx, y + 1, wz
                    );

                    idx.push(idxOffset + 0, idxOffset + 1, idxOffset + 2);
                    idx.push(idxOffset + 0, idxOffset + 2, idxOffset + 3);
                    idxOffset += 4;
                    indexCount += 6;

                    texCoord.push(...blockUV.top);
                }

                if (c.isAir(x, y - 1, z)) {
                    pos.push(wx, y, wz
                    );
                    pos.push(wx + 1, y, wz
                    );
                    pos.push(wx + 1, y, wz + 1);
                    pos.push(wx, y, wz + 1);

                    idx.push(idxOffset + 0, idxOffset + 1, idxOffset + 2);
                    idx.push(idxOffset + 0, idxOffset + 2, idxOffset + 3);
                    idxOffset += 4;
                    indexCount += 6;

                    texCoord.push(...blockUV.bottom);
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
    const result = {
        indexCount,
        ibo,
        positionVbo,
        textureCoordVbo
    };
    return result;
}
