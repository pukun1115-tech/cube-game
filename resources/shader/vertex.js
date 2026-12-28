export const vertexShaderSource = `
attribute vec3 position;
attribute vec2 texture_coord;

uniform mat4 mvp_matrix;

varying vec2 v_texture_coord;

void main(void) {
    v_texture_coord = texture_coord;
    gl_Position = mvp_matrix * vec4(position, 1.0);
}
`;