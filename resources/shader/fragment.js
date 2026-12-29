export const fragmentShaderSource = `
precision mediump float;

uniform sampler2D texture;

varying vec2 v_texture_coord;

void main(void) {
    vec4 tex_color = texture2D(texture, v_texture_coord);
    gl_FragColor = tex_color;
}
`;
