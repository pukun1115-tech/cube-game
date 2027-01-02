import Mat4 from "./utils/matrix.js";
import { deg2rad, rotateVectorXYZ } from "@/utils/rotation.js";
import {
    createShader,
    createProgram,
    createTexture,
    setupSetAttribute
} from "./utils/gl.js";
import { vertexShaderSource } from "@/resources/shader/vertex.js";
import { fragmentShaderSource } from "@/resources/shader/fragment.js";
import { getAttributeLocations, getAttributeStrides, getUniformLocations } from "@/resources/shader/helper.js";
import { drawOpaqueChunks, drawTransparentChunks } from "./chunk-renderer.js";
/** @import Chunk from "@/game/world/chunk.js" */

const glCanvas = /** @type {HTMLCanvasElement} */(document.getElementById("gl-canvas"));
const gl = /** @type {WebGLRenderingContext} */(glCanvas.getContext("webgl"));
if (gl === null) {
    throw new Error("cannot get webgl rendering context.");
}

gl.clearColor(1.0, 1.0, 1.0, 1.0);
gl.enable(gl.DEPTH_TEST);
gl.clearDepth(1.0);
gl.enable(gl.CULL_FACE);
gl.frontFace(gl.CCW);

/**
 * @param {WebGLRenderingContext} gl
 */
function resizeGlCanvas(gl) {
    glCanvas.width = window.innerWidth;
    glCanvas.height = window.innerHeight;
    gl.viewport(0, 0, glCanvas.width, glCanvas.height);
}
window.addEventListener("resize", () => {
    setTimeout(() => {
        resizeGlCanvas(gl);
    }, 20);
});
resizeGlCanvas(gl);

const vertexShader = createShader(gl, vertexShaderSource, "vertex");
const fragmentShader = createShader(gl, fragmentShaderSource, "fragment");
if (vertexShader === null || fragmentShader === null) {
    throw new Error();
}

const program = createProgram(gl, vertexShader, fragmentShader);
if (program === null) {
    throw new Error();
}

gl.useProgram(program);

setupSetAttribute(getAttributeLocations(gl, program), getAttributeStrides());
const uniformLocations = getUniformLocations(gl, program);

const [blockTexture] = await Promise.all([
    createTexture(
        gl,
        new URL("../../resources/images/block_texture.png", import.meta.url).href
    )
]);
gl.activeTexture(gl.TEXTURE0);
gl.uniform1i(uniformLocations["texture"], 0);

let FOV = 80;
const rot = { x: 0, y: 0, z: 0 };
export function setFOV(/** @type {number} */f) {
    FOV = Math.max(60, Math.min(135, f));
}
export function getFOV() {
    return FOV;
}
export function setRot(/** @type {Vec3} */r) {
    rot.x = r.x; rot.y = r.y; rot.z = r.z;
}
export function getRot() {
    return structuredClone(rot);
}

const vMatrix = Mat4.identity(Mat4.create());
const pMatrix = Mat4.identity(Mat4.create());
const vpMatrix = Mat4.identity(Mat4.create());

/**
 * @param {Vec3} pos
 * @param {Map<string, Chunk>} chunks
 */
export function glDraw(pos, chunks) {
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    Mat4.identity(vMatrix);
    Mat4.identity(pMatrix);
    Mat4.identity(vpMatrix);

    const forward = rotateVectorXYZ(
        { x: 0, y: 0, z: 1 },
        { x: deg2rad(rot.x), y: deg2rad(rot.y), z: deg2rad(rot.z) }
    );
    const up = rotateVectorXYZ(
        { x: 0, y: 1, z: 0 },
        { x: deg2rad(rot.x), y: deg2rad(rot.y), z: deg2rad(rot.z) }
    );


    Mat4.lookAt(
        vMatrix,
        [pos.x, pos.y + 1.6, pos.z],
        [pos.x + forward.x, pos.y + 1.6 + forward.y, pos.z + forward.z],
        [up.x, up.y, up.z]
    );

    Mat4.perspective(
        pMatrix,
        deg2rad(FOV),
        glCanvas.width / glCanvas.height,
        0.01,
        1024
    );

    Mat4.multiply(vpMatrix, pMatrix, vMatrix);

    gl.bindTexture(gl.TEXTURE_2D, blockTexture);
    drawOpaqueChunks(gl, uniformLocations, vpMatrix, chunks);

    gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    drawTransparentChunks(gl, uniformLocations, vpMatrix, chunks, pos);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.enable(gl.CULL_FACE);

}