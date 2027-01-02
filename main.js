import { update, getPlayer } from "./game/game.js";
import { getChunks, updateChunks } from "@/game/world/world.js";
import { glDraw, setRot } from "./render/gl/renderer.js";

/**
 * @param {number} currentTime
 * @param {number} lastTime
 */
function mainLoop(currentTime, lastTime) {
    update(currentTime, lastTime);
    updateChunks();
    const player = getPlayer();
    setRot(player.rot);
    glDraw(player.pos, getChunks());
    requestAnimationFrame((next) => {
        mainLoop(next, currentTime);
    });
}

requestAnimationFrame((next) => {
    mainLoop(next, next);
});
