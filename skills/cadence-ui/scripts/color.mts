/** Opaque 8-bit sRGB only. Composite translucent layers before calling these helpers. */
export function hex(input: string): string {
  if (typeof input !== "string" || !/^#[0-9a-f]{6}$/i.test(input)) {
    throw new TypeError("Expected a color in #RRGGBB format");
  }
  return input.toLowerCase();
}

function linearRGB(input: string): number[] {
  const value = hex(input);
  return [1, 3, 5].map(i => {
    const c = parseInt(value.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
}

function encode(channels: number[]): string {
  return "#" + channels.map(c => {
    const v = c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055;
    return Math.round(255 * Math.max(0, Math.min(v, 1))).toString(16).padStart(2, "0");
  }).join("");
}

// https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
function luminance(input: string): number {
  const [r, g, b] = linearRGB(input);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Check thresholds on this raw ratio. Round only for display. */
export function contrast(a: string, b: string): number {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

export function ink(background: string): string {
  return contrast(background, "#000000") >= contrast(background, "#ffffff")
    ? "#000000" : "#ffffff";
}

// Oklab matrices from Björn Ottosson, https://bottosson.github.io/posts/oklab/
function oklab([r, g, b]: number[]): number[] {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s,
  ];
}

function toRGB(lightness: number, a: number, b: number): number[] {
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.2914855480 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s,
  ];
}

// Scaling a and b together changes only OKLCH chroma. Search inward along
// that ray until all three linear channels fit sRGB, avoiding hue shifts from clipping.
function fit(lightness: number, a: number, b: number): string {
  let low = 0, high = 1;
  for (let i = 0; i < 18; i++) {
    const factor = i === 0 ? 1 : (low + high) / 2;
    const rgb = toRGB(lightness, a * factor, b * factor);
    if (rgb.every(c => c >= 0 && c <= 1)) {
      if (factor === 1) return encode(rgb);
      low = factor;
    } else {
      high = factor;
    }
  }
  return encode(toRGB(lightness, a * low, b * low));
}

/** Keep the seed at 500. Near white or black, 8-bit steps on one side
 * can coincide. Select roles by measured contrast, never by step number. */
export function ramp(seed: string): Record<string, string> {
  const [L, a, b] = oklab(linearRGB(seed));
  const stops: Record<string, string> = { 500: hex(seed) };
  for (const [step, fraction] of [[50, .96], [100, .87], [200, .70], [300, .49], [400, .25],
                                  [600, -.14], [700, -.30], [800, -.46], [900, -.62], [950, -.76]]) {
    const target = L + fraction * (fraction > 0 ? 1 - L : L);
    const strength = 1 - fraction ** 2;
    stops[step] = fit(target, a * strength, b * strength);
  }
  return stops;
}
