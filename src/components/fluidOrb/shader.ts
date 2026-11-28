// Fluid Orb from Rare UI, https://rareui.com
// Copyright (c) 2026 Swami Malode, MIT + Commons Clause + Attribution
// https://github.com/swamimalode07/rare-ui/blob/main/LICENSE

export type FluidOrbProps = {

  size: number
  color: string
  animated?: boolean

}

export const STILL_TIME = 4

export const FLUID_COLOR = `
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 point) {
  vec2 p = point;
  float v = 0.0;
  float a = 0.6;
  for (int i = 0; i < 3; i++) {
    v += a * noise(p);
    p *= 2.0;
    a *= 0.5;
  }
  return v;
}

vec3 fluidColor(vec2 uv, float time, vec3 color) {
  float t = time * 0.22;

  vec2 drift = vec2(
    sin(t) + 0.6 * sin(t * 1.7 + 1.3),
    cos(t * 0.8) + 0.6 * cos(t * 1.3 + 2.1)
  );

  vec2 p = vec2(uv.x * 1.8, uv.y * 1.0) + drift * 0.7;

  vec2 q = vec2(fbm(p + drift), fbm(p + vec2(3.2, 1.5) - drift));
  float f = fbm(p + 1.2 * q);

  float g = clamp(1.0 - uv.y, 0.0, 1.0);
  float anchor = smoothstep(0.0, 0.3, uv.y);
  float shade = clamp(g + (f - 0.5) * 0.8 * anchor, 0.0, 1.0);

  vec3 white = vec3(0.99, 1.0, 1.0);
  vec3 light = mix(white, color, 0.5);

  vec3 col = white;
  col = mix(col, light, smoothstep(0.28, 0.52, shade));
  col = mix(col, color, smoothstep(0.58, 0.88, shade));

  return col;
}
`

export function hexToUnitRgb(hex: string) {

  const value = parseInt(hex.slice(1), 16)

  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255]

}