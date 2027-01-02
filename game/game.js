import { clamp } from "@/utils/utils.js";
import { deg2rad } from "@/utils/rotation.js";
import {
    CHUNK_SIZE_X,
    CHUNK_SIZE_Z,
    PLAYER_MOVE_SPEED
} from "@/config.js";

const player = {
    pos: { x: -32, y: 128, z: -32 },
    rot: { x: 60, y: 60, z: 0 },
    get chunkPos() {
        return { x: Math.floor(this.pos.x / CHUNK_SIZE_X), z: Math.floor(this.pos.z / CHUNK_SIZE_Z) };
    }
};
export function getPlayer() {
    return structuredClone(player);
}

//addEventListener
const glCanvas = /** @type {HTMLCanvasElement} */(document.getElementById("gl-canvas"));
document.addEventListener("contextmenu", (e) => { e.preventDefault(); });
glCanvas.addEventListener("click", () => { glCanvas.requestPointerLock() });
document.addEventListener("visibilitychange", () => { if (document.hidden) { document.exitPointerLock(); } });
document.addEventListener("blur", () => { document.exitPointerLock(); });

/** @type {Record<string, boolean>} */
const keyInputs = {};
window.addEventListener("keydown", (e) => { keyInputs[e.code] = true; });
window.addEventListener("keyup", (e) => { keyInputs[e.code] = false; });

/** @type {{ left: boolean, right: boolean, movement: { x: number, y: number } }} */
const mouseInputs = { left: false, right: false, movement: { x: 0, y: 0 } };
glCanvas.addEventListener("mousedown", (e) => {
    if (document.pointerLockElement === glCanvas) {
        if (e.button === 0) {
            mouseInputs.left = true;
        }
        if (e.button === 2) {
            mouseInputs.right = true;
        }
    }
});
glCanvas.addEventListener("mouseup", (e) => {
    if (document.pointerLockElement === glCanvas) {
        if (e.button === 0) {
            mouseInputs.left = false;
        }
        if (e.button === 2) {
            mouseInputs.right = false;
        }
    }
});
glCanvas.addEventListener("mousemove", (e) => {
    if (document.pointerLockElement === glCanvas) {
        mouseInputs.movement.x += e.movementX;
        mouseInputs.movement.y += e.movementY;
    }
});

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
    if (keyInputs["KeyQ"] || keyInputs["ShiftLeft"]) {
        player.pos.y -= PLAYER_MOVE_SPEED * deltaTime;
    }
    if (keyInputs["KeyE"] || keyInputs["Space"]) {
        player.pos.y += PLAYER_MOVE_SPEED * deltaTime;
    }
    player.rot.x = clamp(player.rot.x + mouseInputs.movement.y * 0.15, -89.9, 89.9);
    player.rot.y -= mouseInputs.movement.x * 0.15;
    mouseInputs.movement = { x: 0, y: 0 };
}
