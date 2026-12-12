// The home hero's globe: a sphere of particles that flies in from a scattered cloud and assembles,
// a scan band sweeping its latitudes, beacons for the projects with signal arcs flying between them,
// and two tilted orbit rings with satellites. Canvas 2D with hand-rolled projection (no three.js),
// so it costs nothing in the bundle and stays cool on phones: fewer particles there, DPR capped,
// paused when off screen or in a background tab. Drag (or swipe sideways on a phone) to spin it;
// vertical swipes still scroll the page. Reduced motion draws the assembled globe once.
import { useEffect, useRef } from 'react';
import { useLightTheme, usePhone, useReducedMotion } from './env';

type V3 = [number, number, number];

/** Projects as beacons on the globe, at a hand-picked latitude/longitude each so they spread out. */
const HUBS: { name: string; lat: number; lon: number }[] = [
  { name: 'Selecta', lat: 28, lon: 10 },
  { name: 'Visual Scraper', lat: -12, lon: 70 },
  { name: 'Consolidator', lat: 42, lon: 140 },
  { name: 'Lyric Overlay', lat: -30, lon: -150 },
  { name: 'dsgn', lat: 8, lon: -80 },
  { name: 'Kaabo', lat: 58, lon: -20 },
];

const DARK: V3[] = [
  [40, 224, 236],
  [154, 107, 255],
  [255, 46, 126],
];
const LIGHT: V3[] = [
  [14, 139, 150],
  [106, 60, 224],
  [210, 18, 102],
];

function mixColor(stops: V3[], t: number): V3 {
  const x = Math.min(0.999, Math.max(0, t)) * (stops.length - 1);
  const i = Math.floor(x);
  const f = x - i;
  const a = stops[i];
  const b = stops[i + 1];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}

const rgb = (c: V3, a: number) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a.toFixed(3)})`;

function fromLatLon(lat: number, lon: number): V3 {
  const la = (lat * Math.PI) / 180;
  const lo = (lon * Math.PI) / 180;
  return [Math.cos(la) * Math.cos(lo), Math.sin(la), Math.cos(la) * Math.sin(lo)];
}

/** Great-circle point between unit vectors a and b at u, lifted off the surface mid-way. */
function arcPoint(a: V3, b: V3, u: number, lift: number): V3 {
  const dot = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const om = Math.acos(dot);
  const so = Math.sin(om) || 1;
  const ka = Math.sin((1 - u) * om) / so;
  const kb = Math.sin(u * om) / so;
  const h = 1 + lift * Math.sin(Math.PI * u);
  return [(a[0] * ka + b[0] * kb) * h, (a[1] * ka + b[1] * kb) * h, (a[2] * ka + b[2] * kb) * h];
}

/** Cheap "continents": a few interfering waves over the sphere. */
function land(p: V3) {
  return (
    Math.sin(p[0] * 3.1 + 1.3) * Math.sin(p[1] * 4.2) + Math.sin(p[2] * 5.3 + 2.1) * 0.6 + Math.sin((p[0] + p[2]) * 2.2) * 0.4
  );
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export default function HeroOrb() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const phone = usePhone();
  const light = useLightTheme();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const N = phone ? 560 : 1000;
    const golden = Math.PI * (3 - Math.sqrt(5));
    const pts = Array.from({ length: N }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / N;
      const r = Math.sqrt(1 - y * y);
      const th = i * golden;
      const target: V3 = [Math.cos(th) * r, y, Math.sin(th) * r];
      // Start somewhere in a wide shell around the globe, then fly home.
      const d = 2.2 + Math.random() * 2.4;
      const a = Math.random() * Math.PI * 2;
      const b = Math.acos(Math.random() * 2 - 1);
      const start: V3 = [Math.sin(b) * Math.cos(a) * d, Math.cos(b) * d, Math.sin(b) * Math.sin(a) * d];
      const isLand = land(target) > 0.15;
      return { target, start, delay: Math.random() * 0.7, land: isLand, hueT: (y + 1) / 2 };
    });
    const hubs = HUBS.map((h) => ({ ...h, v: fromLatLon(h.lat, h.lon) }));
    const stops = light ? LIGHT : DARK;

    const dpr = Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 2);
    let W = 0;
    let H = 0;
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      W = r.width;
      H = r.height;
      canvas.width = Math.max(1, Math.round(W * dpr));
      canvas.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(() => {
      resize();
      if (reduced) frame(10);
    });
    ro.observe(canvas);

    // Spin state: a steady drift, plus whatever a drag adds, decaying.
    let rotY = 0.6;
    let vel = 0;
    let tiltX = -0.32;
    let tiltTarget = -0.32;
    let dragging = false;
    let lastX = 0;
    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
    };
    const onMove = (e: PointerEvent) => {
      if (dragging) {
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        vel = Math.max(-0.25, Math.min(0.25, dx * 0.006));
        rotY += dx * 0.006;
      } else if (e.pointerType === 'mouse') {
        tiltTarget = -0.32 + (e.clientY / innerHeight - 0.5) * 0.3;
      }
    };
    const onUp = () => {
      dragging = false;
    };
    canvas.addEventListener('pointerdown', onDown);
    addEventListener('pointermove', onMove, { passive: true });
    addEventListener('pointerup', onUp);
    addEventListener('pointercancel', onUp);

    type Arc = { a: number; b: number; born: number; dur: number };
    const arcs: Arc[] = [];
    let nextArc = 1.2;

    const project = (p: V3, R: number, cx: number, cy: number) => {
      // rotate around Y, then tilt around X
      const cy1 = Math.cos(rotY);
      const sy1 = Math.sin(rotY);
      const x1 = p[0] * cy1 - p[2] * sy1;
      const z1 = p[0] * sy1 + p[2] * cy1;
      const cx1 = Math.cos(tiltX);
      const sx1 = Math.sin(tiltX);
      const y2 = p[1] * cx1 - z1 * sx1;
      const z2 = p[1] * sx1 + z1 * cx1;
      const k = 3 / (4 - Math.max(-3, Math.min(3, z2)));
      return { x: cx + x1 * R * k, y: cy - y2 * R * k, z: z2, k };
    };

    const frame = (t: number) => {
      ctx.clearRect(0, 0, W, H);
      const cx = W / 2;
      const cy = H / 2;
      const R = Math.min(W, H) * 0.3;
      const assemble = reduced ? 1 : Math.min(1, t / 2.2);

      // Atmosphere.
      // Outer radius stays inside the canvas, or the clipped gradient shows a square edge.
      const glow = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, Math.min(W, H) * 0.5);
      glow.addColorStop(0, rgb(stops[0], light ? 0.1 : 0.16 * assemble));
      glow.addColorStop(0.5, rgb(stops[1], light ? 0.06 : 0.08 * assemble));
      glow.addColorStop(1, rgb(stops[2], 0));
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      ctx.globalCompositeOperation = light ? 'source-over' : 'lighter';

      // Orbit rings behind and in front: draw as dotted ellipses with depth.
      const rings = [
        { tilt: 0.42, rad: 1.38, speed: 0.35, phase: 0 },
        { tilt: -0.9, rad: 1.62, speed: -0.22, phase: 2 },
      ];
      for (const ring of rings) {
        const segs = phone ? 70 : 110;
        for (let i = 0; i < segs; i++) {
          const a = (i / segs) * Math.PI * 2;
          const p: V3 = [
            Math.cos(a) * ring.rad,
            Math.sin(a) * ring.rad * Math.sin(ring.tilt),
            Math.sin(a) * ring.rad * Math.cos(ring.tilt),
          ];
          const q = project(p, R, cx, cy);
          const alpha = (0.08 + 0.22 * ((q.z + ring.rad) / (2 * ring.rad))) * assemble;
          ctx.fillStyle = rgb(stops[1], alpha);
          ctx.fillRect(q.x, q.y, 1.4, 1.4);
        }
        const sa = ring.phase + t * ring.speed;
        const sp: V3 = [
          Math.cos(sa) * ring.rad,
          Math.sin(sa) * ring.rad * Math.sin(ring.tilt),
          Math.sin(sa) * ring.rad * Math.cos(ring.tilt),
        ];
        const s = project(sp, R, cx, cy);
        const sr = 2.6 * s.k;
        ctx.fillStyle = rgb(stops[2], 0.9 * assemble);
        ctx.beginPath();
        ctx.arc(s.x, s.y, sr, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgb(stops[2], 0.18 * assemble);
        ctx.beginPath();
        ctx.arc(s.x, s.y, sr * 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Particles.
      const scanY = Math.sin(t * 0.7) * 0.95;
      for (const pt of pts) {
        const local = reduced ? 1 : easeOut(Math.min(1, Math.max(0, (t - pt.delay) / 1.5)));
        const p: V3 = [
          pt.start[0] + (pt.target[0] - pt.start[0]) * local,
          pt.start[1] + (pt.target[1] - pt.start[1]) * local,
          pt.start[2] + (pt.target[2] - pt.start[2]) * local,
        ];
        const q = project(p, R, cx, cy);
        const depth = Math.max(0, Math.min(1, (q.z + 1) / 2));
        const scan = Math.max(0, 1 - Math.abs(pt.target[1] - scanY) / 0.06) * local;
        const size = (pt.land ? 2.1 : 1.2) * q.k * (light ? 1.15 : 1) + scan * 1.6;
        const alpha = (pt.land ? 0.25 + 0.75 * depth * depth : 0.06 + 0.3 * depth * depth) + scan * 0.6;
        const c = scan > 0.2 ? stops[0] : mixColor(stops, (pt.hueT + t * 0.04) % 1);
        ctx.fillStyle = rgb(c, Math.min(1, alpha * (light ? 1.35 : 1)));
        ctx.fillRect(q.x - size / 2, q.y - size / 2, size, size);
      }

      // Signal arcs between project beacons.
      if (!reduced && assemble >= 1 && t > nextArc && arcs.length < (phone ? 3 : 5)) {
        const a = (Math.random() * hubs.length) | 0;
        let b = (Math.random() * hubs.length) | 0;
        if (b === a) b = (a + 1) % hubs.length;
        arcs.push({ a, b, born: t, dur: 2.2 + Math.random() * 1.2 });
        nextArc = t + 0.5 + Math.random() * 0.9;
      }
      const drawArc = (arc: Arc, prog: number) => {
        const A = hubs[arc.a].v;
        const B = hubs[arc.b].v;
        const steps = 36;
        const head = Math.min(1, prog * 1.4);
        const tail = Math.max(0, prog * 1.4 - 0.55);
        ctx.lineWidth = 1.6;
        let prev = project(arcPoint(A, B, tail, 0.32), R, cx, cy);
        for (let i = 1; i <= steps; i++) {
          const u = tail + ((head - tail) * i) / steps;
          const cur = project(arcPoint(A, B, u, 0.32), R, cx, cy);
          const fade = (i / steps) * Math.max(0.15, Math.min(1, (cur.z + 0.6) / 1.2));
          ctx.strokeStyle = rgb(mixColor(stops, i / steps), fade * (prog > 0.8 ? (1 - prog) * 5 : 1));
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(cur.x, cur.y);
          ctx.stroke();
          prev = cur;
        }
        if (head < 1) {
          ctx.fillStyle = rgb(stops[0], 0.95);
          ctx.beginPath();
          ctx.arc(prev.x, prev.y, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      };
      for (let i = arcs.length - 1; i >= 0; i--) {
        const prog = (t - arcs[i].born) / arcs[i].dur;
        if (prog >= 1) arcs.splice(i, 1);
        else drawArc(arcs[i], prog);
      }
      if (reduced) {
        drawArc({ a: 0, b: 1, born: 0, dur: 1 }, 0.6);
        drawArc({ a: 2, b: 4, born: 0, dur: 1 }, 0.6);
      }

      // Beacons + labels on the side facing us.
      ctx.globalCompositeOperation = 'source-over';
      const font = phone ? 9 : 11;
      ctx.font = `${font}px "Space Mono", ui-monospace, monospace`;
      ctx.textBaseline = 'middle';
      hubs.forEach((h, i) => {
        const q = project(h.v, R, cx, cy);
        if (q.z < -0.05) return;
        const vis = Math.min(1, (q.z + 0.05) / 0.4) * assemble;
        const pulse = reduced ? 0.5 : (t * 0.8 + i * 0.37) % 1;
        const col = mixColor(stops, i / (hubs.length - 1));
        ctx.strokeStyle = rgb(col, (1 - pulse) * 0.8 * vis);
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(q.x, q.y, 3 + pulse * 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = rgb(col, vis);
        ctx.beginPath();
        ctx.arc(q.x, q.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
        if (q.z > (phone ? 0.35 : 0.15)) {
          const label = h.name.toUpperCase();
          const lx = q.x + 10;
          const ly = q.y - 12;
          const w = ctx.measureText(label).width + 10;
          ctx.fillStyle = light ? `rgba(255,255,255,${0.75 * vis})` : `rgba(7,8,12,${0.6 * vis})`;
          ctx.fillRect(lx - 5, ly - font * 0.8, w, font * 1.6);
          ctx.fillStyle = rgb(col, vis);
          ctx.fillRect(lx - 5, ly - font * 0.8, 2, font * 1.6);
          ctx.fillStyle = light ? `rgba(20,21,26,${vis})` : `rgba(242,244,248,${vis})`;
          ctx.fillText(label, lx, ly);
        }
      });
    };

    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(canvas);
    const t0 = performance.now();
    let last = t0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible || document.hidden) return;
      const t = (now - t0) / 1000;
      // Spin fast while assembling, then settle into a drift.
      const drift = t < 2.2 ? 1.2 * (1 - t / 2.2) + 0.18 : 0.18;
      if (!dragging) {
        rotY += (drift + vel) * dt;
        vel *= 0.96;
      }
      tiltX += (tiltTarget - tiltX) * 0.05;
      frame(t);
    };
    if (reduced) frame(10);
    else raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      removeEventListener('pointermove', onMove);
      removeEventListener('pointerup', onUp);
      removeEventListener('pointercancel', onUp);
    };
  }, [reduced, phone, light]);

  return <canvas ref={ref} className="fx-orb" aria-label="A particle globe with a beacon for each project" role="img" />;
}
