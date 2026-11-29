const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const themes = require("../themes.js");

const all = themes.GROUPS.flatMap((group) => group.themes);

test("plateUrl reads the url out of a computed background-image", () => {
  assert.equal(themes.plateUrl('url("file:///site/assets/a.jpg")'), "file:///site/assets/a.jpg");
  assert.equal(themes.plateUrl("url('a.jpg')"), "a.jpg");
  assert.equal(themes.plateUrl("url(a.jpg)"), "a.jpg");
  assert.equal(themes.plateUrl("linear-gradient(#000, #000), url(\"a.jpg\")"), "a.jpg");
});

test("plateUrl is empty when there is no plate", () => {
  assert.equal(themes.plateUrl("none"), "");
});

test("a veiled theme previews its veil over the plate", () => {
  assert.equal(
    themes.swatch({ veil: "rgba(0,0,0,0.5)" }, "a.jpg"),
    'linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url("a.jpg")',
  );
});

test("a generated theme previews its own background", () => {
  assert.equal(themes.swatch({ bg: "linear-gradient(red, red)" }, "a.jpg"), "linear-gradient(red, red)");
});

test("theme ids are unique", () => {
  const ids = all.map((theme) => theme.id);
  assert.deepEqual(ids, [...new Set(ids)]);
});

test("the default is a listed theme", () => {
  assert.ok(all.some((theme) => theme.id === themes.DEFAULT));
});

test("every theme has a swatch to preview", () => {
  all.forEach((theme) => assert.ok(theme.veil || theme.bg, theme.id));
});

test("every theme is styled", () => {
  const css = fs.readFileSync(path.join(__dirname, "..", "styles.css"), "utf8");
  all.forEach((theme) => assert.ok(css.includes(`[data-theme="${theme.id}"]`), theme.id));
});
