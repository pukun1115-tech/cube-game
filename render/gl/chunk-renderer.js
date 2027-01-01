import Mat4 from "./utils/matrix.js";
import { setAttribute } from "./utils/gl.js";
import { generateChunkOpaqueMesh, generateChunkTransparentMesh } from "./chunk-mesher.js";
import { CHUNK_SIZE_X, CHUNK_SIZE_Y, CHUNK_SIZE_Z } from "@/config.js";
/** @import Chunk from "@/game/world/chunk.js" */

const mMatrix = Mat4.identity(Mat4.create());
const mvpMatrix = Mat4.identity(Mat4.create());

/**
 * @type {Map<Chunk, { indexCount: number, ibo: WebGLBuffer, positionVbo: WebGLBuffer, textureCoordVbo: WebGLBuffer }>}
 */
const opaqueChunkMeshes = new Map();
/**
 * @type {Map<Chunk, { indexCount: number, ibo: WebGLBuffer, positionVbo: WebGLBuffer, textureCoordVbo: WebGLBuffer }>}
 */
const transparentChunkMeshes = new Map();

let count = 0;

/**
 * @param {WebGLRenderingContext} gl
 * @param {Record<string, WebGLUniformLocation | null>} uniformLocations
 * @param {Float32Array} vpMatrix
 * @param {Map<string, Chunk>} chunks
 */
export function drawOpaqueChunks(gl, uniformLocations, vpMatrix, chunks) {
    count = 0;
    Mat4.identity(mMatrix);
    Mat4.multiply(mvpMatrix, vpMatrix, mMatrix);
    gl.uniformMatrix4fv(uniformLocations["mvp_matrix"], false, mvpMatrix);
    for (const c of chunks.values()) {
        if (c.shouldRegenerateOpaqueMesh && count < 2) {
            const nMesh = opaqueChunkMeshes.get(c);
            if (nMesh !== undefined) {
                gl.deleteBuffer(nMesh.ibo);
                gl.deleteBuffer(nMesh.positionVbo);
                gl.deleteBuffer(nMesh.textureCoordVbo);
                opaqueChunkMeshes.delete(c);
            }
            const result = generateChunkOpaqueMesh(gl, c);
            if (result !== null) {
                opaqueChunkMeshes.set(c, result);
                c.shouldRegenerateOpaqueMesh = false;
                count++;
            }
        }
        const meshes = opaqueChunkMeshes.get(c);
        if (meshes === undefined) { continue; }
        setAttribute(gl, {
            "position": meshes.positionVbo,
            "texture_coord": meshes.textureCoordVbo
        });
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, meshes.ibo);
        gl.drawElements(gl.TRIANGLES, meshes.indexCount, gl.UNSIGNED_SHORT, 0);
    }
}

/**
 * @param {WebGLRenderingContext} gl
 * @param {Record<string, WebGLUniformLocation | null>} uniformLocations
 * @param {Float32Array} vpMatrix
 * @param {Map<string, Chunk>} chunks
 * @param {Vec3} cameraPos
 */
export function drawTransparentChunks(gl, uniformLocations, vpMatrix, chunks, cameraPos) {
    count = 0;
    Mat4.identity(mMatrix);
    Mat4.multiply(mvpMatrix, vpMatrix, mMatrix);
    gl.uniformMatrix4fv(uniformLocations["mvp_matrix"], false, mvpMatrix);

    const sortedChunks = [...chunks.values()].sort((a, b) => {
        const distSquared = (/** @type {Chunk} */c) => {
            const dx = c.x * CHUNK_SIZE_X + (CHUNK_SIZE_X / 2) - cameraPos.x;
            const dy = (CHUNK_SIZE_Y / 2) - cameraPos.y;
            const dz = c.z * CHUNK_SIZE_Z + (CHUNK_SIZE_Z / 2) - cameraPos.z;
            return dx * dx + dy * dy + dz * dz;
        };
        return distSquared(b) - distSquared(a);
    });

    for (const c of sortedChunks) {
        if (c.shouldRegenerateTransparentMesh && count < 2) {
            const nMesh = transparentChunkMeshes.get(c);
            if (nMesh !== undefined) {
                gl.deleteBuffer(nMesh.ibo);
                gl.deleteBuffer(nMesh.positionVbo);
                gl.deleteBuffer(nMesh.textureCoordVbo);
                transparentChunkMeshes.delete(c);
            }
            const result = generateChunkTransparentMesh(gl, c);
            if (result !== null) {
                transparentChunkMeshes.set(c, result);
                c.shouldRegenerateTransparentMesh = false;
                count++;
            }
        }
        const mesh = transparentChunkMeshes.get(c);
        if (mesh === undefined) { continue; }

        setAttribute(gl, {
            "position": mesh.positionVbo,
            "texture_coord": mesh.textureCoordVbo
        });
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.ibo);
        gl.drawElements(gl.TRIANGLES, mesh.indexCount, gl.UNSIGNED_SHORT, 0);
    }
}