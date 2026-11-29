const test = require("node:test");
const assert = require("node:assert/strict");
const sky = require("../sky.js");

test("the same seed draws the same sequence", () => {
  const a = sky.mulberry32(20260901);
  const b = sky.mulberry32(20260901);
  const first = Array.from({ length: 5 }, a);
  assert.deepEqual(first, Array.from({ length: 5 }, b));
  assert.equal(first[0], 0.723907511215657);
});

test("draws stay within [0, 1)", () => {
  const random = sky.mulberry32(1);
  for (let i = 0; i < 1000; i += 1) {
    const v = random();
    assert.ok(v >= 0 && v < 1, `${v} out of range`);
  }
});

test("wrap folds negatives and overflow back into range", () => {
  assert.equal(sky.wrap(-10, 100), 90);
  assert.equal(sky.wrap(250, 100), 50);
  assert.equal(sky.wrap(42, 100), 42);
});

test("the pool is fixed by the seed", () => {
  const pool = (seed) => sky.starPool(sky.mulberry32(seed), ["a", "b"], 50);
  assert.deepEqual(pool(7), pool(7));
  assert.notDeepEqual(pool(7), pool(8));
  pool(7).forEach((star) => {
    assert.ok(star.z >= 0.15 && star.z < 1);
    assert.ok(["a", "b"].includes(star.color));
  });
});

test("star count scales with area and caps at the pool", () => {
  assert.equal(sky.starCount(300, 500, 900), 100);
  assert.equal(sky.starCount(3000, 2000, 900), 900);
});

const still = { width: 1000, height: 800, pointer: { x: 0.5, y: 0.5 }, scrollY: 0, time: 0, still: true };
const star = { x: 0.25, y: 0.5, z: 1, phase: 0 };

test("a centred, unscrolled view places a star at its home", () => {
  const p = sky.place(star, still);
  assert.equal(p.x, 250);
  assert.equal(p.y, 400);
  assert.equal(p.alpha, 0.14 + 0.4);
});

test("near stars move with the pointer", () => {
  assert.ok(sky.place(star, { ...still, pointer: { x: 1, y: 0.5 } }).x > 250);
});

test("scrolling past the bottom wraps to the top", () => {
  const p = sky.place(star, { ...still, scrollY: 10000 });
  assert.ok(p.y >= 0 && p.y < still.height);
});

test("reduced motion stills the twinkle", () => {
  const view = { ...still, time: 2400 * (Math.PI / 2) };
  assert.equal(sky.place(star, view).alpha, 0.14 + 0.4);
  assert.notEqual(sky.place(star, { ...view, still: false }).alpha, 0.14 + 0.4);
});
