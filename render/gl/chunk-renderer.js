import Mat4 from "./utils/matrix.js";
import { setAttribute } from "./utils/gl.js";
import { generateChunkMesh } from "./chunk-mesher.js";
/** @import {Chunk} from "@/game/world/chunk.js" */

const mMatrix = Mat4.identity(Mat4.create());
const mvpMatrix = Mat4.identity(Mat4.create());

/**
 * @type {Map<Chunk, { indexCount:number, ibo:WebGLBuffer, positionVbo:WebGLBuffer, textureCoordVbo:WebGLBuffer }>}
 */
const chunkMeshes = new Map();

let count = 0;

/**
 * @param {WebGLRenderingContext} gl
 * @param {Record<string, WebGLUniformLocation | null>} uniformLocations
 * @param {Float32Array} vpMatrix
 * @param {Map<string, Chunk>} chunks
 */
export function drawChunks(gl, uniformLocations, vpMatrix, chunks) {
    count = 0;
    Mat4.identity(mMatrix);
    Mat4.multiply(mvpMatrix, vpMatrix, mMatrix);
    gl.uniformMatrix4fv(uniformLocations["mvp_matrix"], false, mvpMatrix);
    for (const c of chunks.values()) {
        if (!chunkMeshes.has(c) && count < 4) {
            const result = generateChunkMesh(gl, c);
            if (result !== null) {
                chunkMeshes.set(c, result);
                count++;
            }
        }
        const meshes = chunkMeshes.get(c);
        if (meshes === undefined) { continue; }
        setAttribute(gl, {
            "position": meshes.positionVbo,
            "texture_coord": meshes.textureCoordVbo
        });
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, meshes.ibo);
        gl.drawElements(gl.TRIANGLES, meshes.indexCount, gl.UNSIGNED_SHORT, 0);
    }
}
