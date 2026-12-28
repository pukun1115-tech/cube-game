/**
 * @param {WebGLRenderingContext} gl
 * @param {string} source
 * @param {"vertex" | "fragment"} type
 * @returns {WebGLShader | null}
 */
export function createShader(gl, source, type) {
    /** @type {WebGLShader | null} */
    let shader = null;

    if (type === "vertex") {
        shader = gl.createShader(gl.VERTEX_SHADER);
    } else if (type === "fragment") {
        shader = gl.createShader(gl.FRAGMENT_SHADER);
    }

    if (shader === null) {
        console.error(`cannot create shader. type: ${type}`);
        return null;
    }

    gl.shaderSource(shader, source);
    gl.compileShader(shader);

    if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        return shader;
    } else {
        console.error(gl.getShaderInfoLog(shader));
        return null;
    }
}

/**
 * @param {WebGLRenderingContext} gl
 * @param {WebGLShader} vs
 * @param {WebGLShader} fs
 * @returns {WebGLProgram | null}
 */
export function createProgram(gl, vs, fs) {
    /** @type {WebGLProgram | null} */
    const program = gl.createProgram();
    if (program === null) {
        console.error("cannot create program.");
        return null;
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);

    gl.linkProgram(program);

    if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
        return program;
    } else {
        console.error(gl.getProgramInfoLog(program));
        return null;
    }
}

/**
 * @param {WebGLRenderingContext} gl
 * @param {Array<number> | Float32Array} data
 * @returns {WebGLBuffer | null}
 */
export function createVbo(gl, data) {
    /** @type {WebGLBuffer | null} */
    const vbo = gl.createBuffer();
    if (vbo === null) {
        console.error("cannot create buffer.");
        return null;
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);

    return vbo;
}

/**
 * @param {WebGLRenderingContext} gl
 * @param {Array<number> | Uint16Array} data 
 * @returns {WebGLBuffer | null}
 */
export function createIbo(gl, data) {
    /** @type {WebGLBuffer | null} */
    const ibo = gl.createBuffer();
    if (ibo === null) {
        return null;
    }

    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(data), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null);

    return ibo;
}

/**
 * @param {WebGLRenderingContext} gl
 * @param {string} source
 * @returns {Promise<WebGLTexture>}
 */
export function createTexture(gl, source) {
    return new Promise((resolve, reject) => {
        const img = new Image();

        img.onload = () => {
            try {
                const tex = gl.createTexture();

                if (tex === null) {
                    reject(new Error("cannot create texture."));
                    return;
                }

                gl.activeTexture(gl.TEXTURE0);
                gl.bindTexture(gl.TEXTURE_2D, tex);

                gl.texImage2D(
                    gl.TEXTURE_2D,
                    0,
                    gl.RGBA,
                    gl.RGBA,
                    gl.UNSIGNED_BYTE,
                    img
                );
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST_MIPMAP_NEAREST);
                gl.generateMipmap(gl.TEXTURE_2D);

                gl.bindTexture(gl.TEXTURE_2D, null);

                resolve(tex);
            } catch (err) {
                reject(err);
            }
        };

        img.onerror = () => {
            reject(new Error(`failed to load texture. source: ${source}`));
        };

        img.src = source;
    });
}

/**
 * @type {Record<string, number> | null}
 */
let attLocations = null;
/**
 * @type {Record<string, number> | null}
 */
let attStrides = null;

/**
 * @param {Record<string, number>} locations
 * @param {Record<string, number>} strides
 */
export function setupSetAttribute(locations, strides) {
    attLocations = locations;
    attStrides = strides;
}

/**
 * @param {WebGLRenderingContext} gl
 * @param {Record<string, WebGLBuffer>} vbos
 * @returns {void}
 */
export function setAttribute(gl, vbos) {
    if (attLocations === null || attStrides === null) {
        return;
    }
    for (const key of Object.keys(vbos)) {
        gl.bindBuffer(gl.ARRAY_BUFFER, vbos[key]);
        gl.enableVertexAttribArray(attLocations[key]);
        gl.vertexAttribPointer(attLocations[key], attStrides[key], gl.FLOAT, false, 0, 0);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
}
