// Full-page living backdrop: domain-warped noise clouds in the neon palette, twinkling stars, and
// a hue that rotates as you scroll, so each section sits in its own colour. Raw WebGL (one
// triangle, one shader), rendered at a third of screen resolution and upscaled: clouds are soft
// anyway, and it keeps phones cool. Light theme gets a pastel wash instead of neon on black.
// Pauses in background tabs; reduced motion draws one still frame (and redraws on scroll).
import { useEffect, useRef } from 'react';
import { useLightTheme, usePhone, useReducedMotion } from './env';

const VS = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FS = `
precision mediump float;
uniform vec2 uRes; uniform float uTime; uniform float uScroll; uniform vec2 uMouse; uniform float uLight;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a * noise(p); p = p * 2.03 + 11.7; a *= 0.5; } return v; }
vec3 pal(float t){
  // cyan -> violet -> magenta -> electric blue -> teal. Warm hues stay out: at cloud brightness
  // they mix to olive and brown.
  vec3 c0 = vec3(0.16, 0.88, 0.93), c1 = vec3(0.6, 0.42, 1.0), c2 = vec3(1.0, 0.18, 0.5), c3 = vec3(0.2, 0.3, 1.0), c4 = vec3(0.0, 0.95, 0.75);
  t = fract(t) * 5.0;
  if (t < 1.0) return mix(c0, c1, t);
  if (t < 2.0) return mix(c1, c2, t - 1.0);
  if (t < 3.0) return mix(c2, c3, t - 2.0);
  if (t < 4.0) return mix(c3, c4, t - 3.0);
  return mix(c4, c0, t - 4.0);
}
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  p += uMouse * 0.04;
  float t = uTime * 0.035;
  vec2 q = vec2(fbm(p * 1.6 + vec2(t, -t)), fbm(p * 1.6 + vec2(-t * 0.7, t * 1.3) + 4.2));
  vec2 r = vec2(fbm(p * 1.9 + q * 2.6 + vec2(1.7, 9.2) + t), fbm(p * 1.9 + q * 2.6 + vec2(8.3, 2.8) - t));
  float n = fbm(p * 1.3 + r * 2.2 + uScroll * 1.5);
  float hue = uScroll * 1.6 + n * 0.55 + r.x * 0.35;
  float a1 = pow(smoothstep(0.35, 0.95, n), 1.4);
  float a2 = pow(smoothstep(0.5, 1.05, r.y), 1.6);
  float fil = pow(1.0 - abs(fract(n * 6.0 + t) - 0.5) * 2.0, 18.0) * smoothstep(0.4, 0.8, n);
  float vig = smoothstep(1.25, 0.2, length((uv - 0.5) * vec2(1.4, 1.0)));
  if (uLight > 0.5) {
    // Pastel: tint a warm paper base toward the palette, never darker than a light wash.
    vec3 base = vec3(0.969, 0.961, 0.949);
    vec3 tint = pal(hue) * a1 * 0.55 + pal(hue + 0.33) * a2 * 0.35 + pal(hue + 0.6) * fil * 0.25;
    float amt = clamp(a1 * 0.45 + a2 * 0.3 + fil * 0.2, 0.0, 0.55) * (0.6 + 0.4 * (1.0 - vig));
    gl_FragColor = vec4(mix(base, base * 0.55 + tint * 0.6, amt), 1.0);
    return;
  }
  vec3 col = pal(hue) * a1 * 1.25 + pal(hue + 0.33) * a2 * 0.8 + pal(hue + 0.6) * fil * 0.35;
  vec2 sp = gl_FragCoord.xy / 2.0;
  float s = hash(floor(sp));
  float tw = 0.5 + 0.5 * sin(uTime * 2.0 + s * 40.0);
  col += vec3(step(0.9975, s) * tw * 0.9);
  // Keep the middle of the screen calmer so text stays readable.
  col *= 0.42 + 0.3 * vig;
  gl_FragColor = vec4(vec3(0.027, 0.031, 0.047) + col, 1.0);
}`;

export default function Nebula() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const phone = usePhone();
  const light = useLightTheme();

  useEffect(() => {
    const c = ref.current;
    const gl = c?.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!c || !gl) return;
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const uRes = u('uRes'),
      uTime = u('uTime'),
      uScroll = u('uScroll'),
      uMouse = u('uMouse');
    gl.uniform1f(u('uLight'), light ? 1 : 0);

    const scale = phone ? 0.28 : 0.34;
    const resize = () => {
      c.width = Math.max(1, Math.round(innerWidth * scale));
      c.height = Math.max(1, Math.round(innerHeight * scale));
      gl.viewport(0, 0, c.width, c.height);
      gl.uniform2f(uRes, c.width, c.height);
    };
    resize();
    addEventListener('resize', resize);
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const move = (e: PointerEvent) => {
      mouse.tx = (e.clientX / innerWidth) * 2 - 1;
      mouse.ty = -((e.clientY / innerHeight) * 2 - 1);
    };
    addEventListener('pointermove', move, { passive: true });
    let scroll = 0;
    const t0 = performance.now();
    let raf = 0;
    const draw = (snap = false) => {
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      scroll = snap ? scrollY / max : scroll + (scrollY / max - scroll) * 0.06;
      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.y += (mouse.ty - mouse.y) * 0.04;
      gl.uniform1f(uTime, reduced ? 20 : (performance.now() - t0) / 1000);
      gl.uniform1f(uScroll, scroll);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const cleanup = () => {
      cancelAnimationFrame(raf);
      removeEventListener('resize', resize);
      removeEventListener('pointermove', move);
    };
    if (reduced) {
      draw(true);
      const onScroll = () => draw(true);
      addEventListener('scroll', onScroll, { passive: true });
      return () => {
        cleanup();
        removeEventListener('scroll', onScroll);
      };
    }
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!document.hidden) draw();
    };
    loop();
    return cleanup;
  }, [reduced, phone, light]);

  return <canvas ref={ref} aria-hidden="true" className="fx-nebula" />;
}
