/**
 * @param {number} t
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export function clamp(t, min, max) {
    return Math.min(max, Math.max(min, t));
}
