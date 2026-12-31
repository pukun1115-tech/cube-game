import Mat4 from "./utils/matrix.js";
import { setAttribute } from "./utils/gl.js";

const mMatrix = Mat4.identity(Mat4.create());
const mvpMatrix = Mat4.identity(Mat4.create());

/**
 * @param {WebGLRenderingContext} gl
 * @param {Float32Array} vpMatrix
 * @param {Array<*>} objects
 */
export function drawTransparentObjects(gl, vpMatrix, objects) {
    for (const object of objects) {
        //
    }
}