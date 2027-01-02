import { deg2rad } from "@/utils/rotation.js";
import { PLAYER_MOVE_SPEED } from "@/config.js";

const player = {
    pos: { x: -32, y: 256, z: -32 },
    rot: { x: 60, y: 60, z: 0 }
};
export function getPlayer() {
    return structuredClone(player);
}

/**
 * @type {Record<string, boolean>}
 */
const keyInputs = {};
window.addEventListener("keydown", (e) => { keyInputs[e.code] = true; });
window.addEventListener("keyup", (e) => { keyInputs[e.code] = false; });

/**
 * @param {number} currentTime 
 * @param {number} lastTime 
 */
export function update(currentTime, lastTime) {
    const deltaTime = (currentTime - lastTime) / 1000;
    const cosy = Math.cos(deg2rad(player.rot.y));
    const siny = Math.sin(deg2rad(player.rot.y));
    if (keyInputs["KeyW"] === true) {
        player.pos.x += PLAYER_MOVE_SPEED * deltaTime * siny;
        player.pos.z += PLAYER_MOVE_SPEED * deltaTime * cosy;
    }
    if (keyInputs["KeyS"] === true) {
        player.pos.x += -PLAYER_MOVE_SPEED * deltaTime * siny;
        player.pos.z += -PLAYER_MOVE_SPEED * deltaTime * cosy;
    }
    if (keyInputs["KeyA"] === true) {
        player.pos.x += PLAYER_MOVE_SPEED * deltaTime * cosy;
        player.pos.z += -PLAYER_MOVE_SPEED * deltaTime * siny;
    }
    if (keyInputs["KeyD"] === true) {
        player.pos.x += -PLAYER_MOVE_SPEED * deltaTime * cosy;
        player.pos.z += PLAYER_MOVE_SPEED * deltaTime * siny;
    }
    if (keyInputs["KeyQ"]) {
        player.pos.y -= PLAYER_MOVE_SPEED * deltaTime;
    }
    if (keyInputs["KeyE"]) {
        player.pos.y += PLAYER_MOVE_SPEED * deltaTime;
    }
    if (keyInputs["ArrowRight"] === true) {
        player.rot.y--;
    }
    if (keyInputs["ArrowLeft"] === true) {
        player.rot.y++;
    }
    if (keyInputs["ArrowUp"] === true) {
        player.rot.x--;
    }
    if (keyInputs["ArrowDown"] === true) {
        player.rot.x++;
    }
}
