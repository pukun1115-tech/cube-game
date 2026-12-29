/**
 * @param {WebGLRenderingContext} gl
 * @param {WebGLProgram} prg
 * @returns {Record<string, number>}
 */
export function getAttributeLocations(gl, prg) {
    return {
        "position": gl.getAttribLocation(prg, "position"),
        "texture_coord": gl.getAttribLocation(prg, "texture_coord")
    };
}

/**
 * @returns {Record<string, number>}
 */
export function getAttributeStrides() {
    return {
        "position": 3,
        "texture_coord": 2
    };
}

/**
 * @param {WebGLRenderingContext} gl
 * @param {WebGLProgram} prg
 * @returns {Record<string, WebGLUniformLocation | null>}
 */
export function getUniformLocations(gl, prg) {
    return {
        "mvp_matrix": gl.getUniformLocation(prg, "mvp_matrix"),
        "texture": gl.getUniformLocation(prg, "texture"),
    };
}
