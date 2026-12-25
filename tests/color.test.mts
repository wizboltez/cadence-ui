import assert from "node:assert/strict";
import test from "node:test";
import { contrast, hex, ink, ramp } from "../skills/cadence-ui/scripts/color.mts";

const black = "#000000", white = "#ffffff";

test("accept only opaque six-digit hex and normalize case", () => {
  assert.equal(hex("#123AbC"), "#123abc");
  for (const value of ["", "123456", "#abc", "#ABCDEF80", "#gggggg", " #000000", "#000000\n"]) {
    assert.throws(() => hex(value), TypeError);
    assert.throws(() => contrast(black, value), TypeError);
    assert.throws(() => ink(value), TypeError);
    assert.throws(() => ramp(value), TypeError);
  }
});

test("use WCAG sRGB luminance and compare ratios before rounding", () => {
  assert.equal(contrast(black, white), 21);
  assert.equal(contrast("#345678", "#345678"), 1);
  assert.equal(contrast("#AABBCC", "#567890"), contrast("#567890", "#aabbcc"));
  assert.ok(Math.abs(contrast("#ff0000", black) - 5.252) < 1e-12);
  assert.ok(Math.abs(contrast("#0a0a0a", black) - (1 + 20 * 10 / 255 / 12.92)) < 1e-12);
  const almost = contrast("#705efa", white);
  assert.equal(almost.toFixed(2), "4.50");
  assert.ok(almost < 4.5);
});

test("choose the higher contrast foreground even near the crossover", () => {
  assert.equal(ink("#757575"), white);
  assert.equal(ink("#767676"), black);
  assert.equal(ink("#ffff00"), black);
  assert.equal(ink("#0000ff"), white);
  for (let n = 0; n <= 255; n++) {
    const gray = "#" + n.toString(16).padStart(2, "0").repeat(3);
    assert.ok(contrast(ink(gray), gray) >= 4.5);
  }
});

test("produce ordered, seed-anchored sRGB stops for brand colors and primaries", () => {
  for (const seed of ["#235246", "#2563EB", "#A83365", "#ff00ff", "#0000ff", "#ffff00", "#00ff00"]) {
    const palette = ramp(seed);
    assert.deepEqual(Object.keys(palette).map(Number), [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]);
    assert.equal(palette[500], seed.toLowerCase());
    const colors = Object.values(palette);
    for (const [i, color] of colors.entries()) {
      assert.equal(color, hex(color));
      if (i) assert.ok(contrast(color, white) > contrast(colors[i - 1], white), seed);
    }
  }
});

test("reduce chroma at the sRGB boundary without clipping hue", () => {
  const blue = ramp("#2563eb");
  assert.equal(blue[200], "#bbd3ff");
  assert.equal(blue[700], "#0032a6");
});

test("gray stays neutral and endpoint seeds allow repeated stops", () => {
  for (const seed of [white, "#fefefe", "#888888", "#010101", black]) {
    const stops = ramp(seed);
    for (const color of Object.values(stops)) assert.match(color, /^#([0-9a-f]{2})\1\1$/);
    assert.equal(stops[500], seed);
  }
  assert.equal(ramp(white)[50], white);
  assert.equal(ramp(black)[950], black);
});
