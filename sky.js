/* The Deep Field's geometry: where each star sits, given the view. No DOM. */
const ccSky = (() => {
  const mulberry32 = (a) => () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const starPool = (random, palette, length) =>
    Array.from({ length }, () => ({
      x: random(),
      y: random(),
      z: 0.15 + random() * 0.85,
      phase: random() * Math.PI * 2,
      color: palette[Math.floor(random() * palette.length)],
    }));

  const starCount = (width, height, poolSize) =>
    Math.min(poolSize, Math.round((width * height) / 1500));

  const wrap = (v, max) => ((v % max) + max) % max;

  const place = (star, { width, height, pointer, scrollY, time, still }) => {
    const layer = star.z ** 2;
    const twinkle = still ? 0 : Math.sin(time / 2400 + star.phase) * 0.07;
    return {
      x: star.x * width + (pointer.x - 0.5) * 105 * layer,
      y: wrap(
        star.y * height + (pointer.y - 0.5) * 68 * layer - scrollY * 0.075 * layer,
        height,
      ),
      radius: star.z * (1.25 + 0.7 * layer),
      alpha: 0.14 + star.z * 0.4 + twinkle,
    };
  };

  return Object.freeze({ mulberry32, starPool, starCount, wrap, place });
})();

if (typeof module === "object") module.exports = ccSky;
