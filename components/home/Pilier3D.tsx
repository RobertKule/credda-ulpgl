"use client";

import { useEffect, useRef } from "react";

/**
 * Un petit objet en volume par pilier, dessiné sur un canevas 2D : quelques
 * points et faces projetés à la main, sans WebGL ni bibliothèque. Le calcul ne
 * tourne que pour le pilier affiché, et seulement s'il est à l'écran. Décoratif.
 */
type V = [number, number, number];
type Rgb = [number, number, number];
interface Item {
  z: number;
  draw: () => void;
}

const WHITE: Rgb = [240, 253, 244];
const MINT: Rgb = [134, 239, 172];
const GREEN: Rgb = [52, 160, 92];

const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** Apparition avec un léger dépassement, `at` secondes après l'arrivée du pilier. */
const pop = (t: number, at: number) => {
  const k = clamp((t - at) / 0.7) - 1;
  return t < at ? 0 : 1 + 2.4 * k * k * k + 1.4 * k * k;
};

/** Repère, projection et tampon de dessin d'une image. */
class Stage {
  items: Item[] = [];
  constructor(
    private c: CanvasRenderingContext2D,
    private w: number,
    private h: number,
    private turn: number,
    private tilt: number,
    private zoom: number
  ) {}

  private view([x, y, z]: V): V {
    const cy = Math.cos(this.turn), sy = Math.sin(this.turn), cx = Math.cos(this.tilt), sx = Math.sin(this.tilt);
    const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
    return [x1, y * cx - z1 * sx, y * sx + z1 * cx];
  }
  private flat([x, y, z]: V): [number, number, number] {
    const k = (7 / (7 - z)) * this.zoom;
    return [this.w / 2 + x * k, this.h / 2 - y * k, k];
  }

  face(points: V[], normal: V, color: Rgb, alpha = 1) {
    const n = this.view(normal);
    const v = points.map((p) => this.view(p));
    const mid = v.reduce((s, p) => [s[0] + p[0], s[1] + p[1], s[2] + p[2]], [0, 0, 0]).map((a) => a / v.length);
    // Face tournée vers l'arrière : inutile de la dessiner.
    if (n[0] * -mid[0] + n[1] * -mid[1] + n[2] * (7 - mid[2]) <= 0) return;
    const light = 0.38 + 0.62 * clamp(n[0] * -0.35 + n[1] * 0.8 + n[2] * 0.48);
    this.items.push({
      z: mid[2],
      draw: () => {
        this.c.fillStyle = `rgba(${color.map((a) => Math.round(a * light)).join(",")},${alpha})`;
        this.c.beginPath();
        v.forEach((p, i) => {
          const [x, y] = this.flat(p);
          if (i) this.c.lineTo(x, y);
          else this.c.moveTo(x, y);
        });
        this.c.fill();
      },
    });
  }

  /** Pavé posé sur `y`, de centre (x, z). */
  box(x: number, y: number, z: number, sx: number, sy: number, sz: number, color: Rgb) {
    if (sy <= 0.002 || sx <= 0.002) return;
    const a = sx / 2, b = sz / 2, t = y + sy;
    this.face([[x - a, t, z - b], [x + a, t, z - b], [x + a, t, z + b], [x - a, t, z + b]], [0, 1, 0], color);
    this.face([[x - a, y, z + b], [x + a, y, z + b], [x + a, t, z + b], [x - a, t, z + b]], [0, 0, 1], color);
    this.face([[x - a, y, z - b], [x + a, y, z - b], [x + a, t, z - b], [x - a, t, z - b]], [0, 0, -1], color);
    this.face([[x + a, y, z - b], [x + a, y, z + b], [x + a, t, z + b], [x + a, t, z - b]], [1, 0, 0], color);
    this.face([[x - a, y, z - b], [x - a, y, z + b], [x - a, t, z + b], [x - a, t, z - b]], [-1, 0, 0], color);
  }

  line(a: V, b: V, color: Rgb, alpha: number, width = 0.02) {
    const p = this.view(a), q = this.view(b);
    const z = (p[2] + q[2]) / 2;
    this.items.push({
      z,
      draw: () => {
        const [x1, y1, k] = this.flat(p), [x2, y2] = this.flat(q);
        this.c.strokeStyle = `rgba(${color.join(",")},${alpha * (0.45 + 0.55 * clamp((z + 1.6) / 3.2))})`;
        this.c.lineWidth = Math.max(1, width * k);
        this.c.beginPath();
        this.c.moveTo(x1, y1);
        this.c.lineTo(x2, y2);
        this.c.stroke();
      },
    });
  }

  ball(p: V, r: number, color: Rgb) {
    if (r <= 0) return;
    const v = this.view(p);
    this.items.push({
      z: v[2] + r,
      draw: () => {
        const [x, y, k] = this.flat(v);
        const light = 0.45 + 0.55 * clamp((v[2] + 1.6) / 3.2);
        this.c.fillStyle = `rgb(${color.map((a) => Math.round(a * light)).join(",")})`;
        this.c.beginPath();
        this.c.arc(x, y, r * k, 0, Math.PI * 2);
        this.c.fill();
      },
    });
  }

  paint() {
    this.items.sort((a, b) => a.z - b.z).forEach((i) => i.draw());
  }
}

type Scene = (s: Stage, t: number) => void;

/** 1. Le projet : des marches qui se bâtissent, puis le drapeau. */
const projet: Scene = (s, t) => {
  const n = 5;
  for (let i = 0; i < n; i++) {
    const k = pop(t, 0.1 + i * 0.16);
    s.box(-1.4 + i * 0.7, -0.9, 0, 0.66, (0.3 + i * 0.34) * k, 1.3, i === n - 1 ? MINT : i % 2 ? GREEN : WHITE);
  }
  const k = pop(t, 1);
  if (k > 0) {
    const top = 0.76, h = 0.95 * k;
    s.line([1.4, top, 0], [1.4, top + h, 0], WHITE, 1, 0.045);
    for (let i = 0; i < 6; i++) {
      const wave = (x: number) => Math.sin(t * 4 - x * 7) * 0.09 * x * 2;
      const a = i * 0.11, b = a + 0.11;
      for (const n of [1, -1])
        s.face([[1.4 + a, top + h - 0.42, wave(a)], [1.4 + b, top + h - 0.42, wave(b)], [1.4 + b, top + h, wave(b)], [1.4 + a, top + h, wave(a)]], [0, 0.3 * n, n], MINT);
    }
  }
  // La bille monte les marches, étape par étape.
  if (t > 1.2) {
    const u = ((t - 1.2) * 0.9) % (n + 0.8);
    const i = Math.min(n - 1, Math.floor(u));
    const f = i === n - 1 ? 0 : clamp((u - i) * 1.5);
    const at = (j: number) => -0.6 + j * 0.34;
    s.ball([-1.4 + (i + f) * 0.7, at(i) + 0.34 * f + 0.13 + Math.sin(f * Math.PI) * 0.36, 0.38], 0.12, WHITE);
  }
};

/** 2. Les données : un relevé en volume, qui respire. */
const donnees: Scene = (s, t) => {
  const cols = 6, rows = 3;
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const k = pop(t, 0.05 + i * 0.09 + j * 0.07);
      const base = 0.35 + i * 0.2 + 0.28 * Math.sin(i * 2.1 + j * 1.7);
      const h = Math.max(0.1, base + 0.2 * Math.sin(t * 1.5 + i * 0.8 + j * 1.3)) * k;
      s.box(-1.45 + i * 0.58, -0.85, -0.6 + j * 0.6, 0.4, h, 0.4, j === 0 ? GREEN : j === 1 ? WHITE : MINT);
    }
};

/** 3. La conférence : un amphithéâtre où la parole se propage. */
const conference: Scene = (s, t) => {
  const k = pop(t, 0.05);
  s.box(0, -0.8, 0.95, 0.62, 0.34 * k, 0.3, GREEN);
  s.ball([0, -0.05 + 0.04 * Math.sin(t * 5), 0.85], 0.2 * k, MINT);
  for (let r = 0; r < 4; r++) {
    const n = 6 + r * 2, radius = 0.85 + r * 0.42;
    for (let i = 0; i < n; i++) {
      const a = Math.PI * (0.08 + (0.84 * i) / (n - 1));
      const x = Math.cos(a) * radius, z = 0.85 - Math.sin(a) * radius;
      const seat = pop(t, 0.2 + r * 0.14 + i * 0.02);
      const wave = Math.max(0, Math.sin(t * 2.6 - r * 0.95)) ** 6;
      s.box(x, -0.8, z, 0.24, (0.12 + r * 0.25) * seat, 0.24, WHITE);
      s.ball([x, -0.8 + (0.12 + r * 0.25) * seat + 0.13 + wave * 0.17, z], 0.105 * seat, wave > 0.35 ? MINT : WHITE);
    }
  }
};

/** 4. Le réseau : un globe de points reliés, où circulent les échanges. */
const NODES: V[] = Array.from({ length: 30 }, (_, i) => {
  const y = 1 - (2 * (i + 0.5)) / 30, r = Math.sqrt(1 - y * y), a = i * 2.39996;
  return [Math.cos(a) * r * 1.35, y * 1.35, Math.sin(a) * r * 1.35];
});
const LINKS = NODES.flatMap((p, i) =>
  NODES.map((q, j) => ({ i, j, d: Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) }))
    .filter((l) => l.j !== i)
    .sort((a, b) => a.d - b.d)
    .slice(0, 3)
    .filter((l) => i < l.j)
);
const reseau: Scene = (s, t) => {
  LINKS.forEach(({ i, j }, n) => {
    const k = clamp((t - 0.35 - n * 0.018) / 0.5);
    if (!k) return;
    const mix = (u: number): V => [0, 1, 2].map((a) => NODES[i][a] + (NODES[j][a] - NODES[i][a]) * u) as V;
    s.line(NODES[i], mix(k), WHITE, 0.75);
    if (n % 5 === 0 && t > 1.6) s.ball(mix((t * 0.55 + n * 0.37) % 1), 0.055, MINT);
  });
  NODES.forEach((p, i) => s.ball(p, (i % 6 === 0 ? 0.13 : 0.075) * pop(t, i * 0.03), i % 6 === 0 ? MINT : WHITE));
};

const SCENES: { draw: Scene; spin: boolean; tilt: number }[] = [
  { draw: projet, spin: false, tilt: 0.42 },
  { draw: donnees, spin: false, tilt: 0.5 },
  { draw: conference, spin: false, tilt: 0.62 },
  { draw: reseau, spin: true, tilt: 0.3 },
];

export default function Pilier3D({ index, active }: { index: number; active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const c = canvas?.getContext("2d");
    if (!canvas || !c) return;
    if (!active) return;
    const scene = SCENES[index % SCENES.length];
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    let raf = 0;
    let start = 0;
    let lean = 0;
    let target = 0;
    // L'objet se tourne un peu vers la souris.
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === "mouse") target = (e.clientX / window.innerWidth - 0.5) * 0.9;
    };
    const frame = (now: number) => {
      start ||= now;
      const t = (now - start) / 1000;
      lean += (target - lean) * 0.06;
      // Il arrive en tournant, puis se balance (ou tourne sans fin, pour le globe).
      const arrive = (1 - clamp(t / 1.4)) ** 3 * 2.4;
      const turn = (scene.spin ? t * 0.32 : -0.55 + Math.sin(t * 0.55) * 0.3) + arrive + lean;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, w, h);
      c.lineCap = "round";
      const stage = new Stage(c, w, h, turn, scene.tilt, h / 3.7);
      scene.draw(stage, t);
      stage.paint();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
    };
  }, [active, index]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={`-ml-3 block h-32 w-48 transition-[opacity,transform] duration-500 lg:-ml-6 lg:h-[clamp(11rem,30vh,17rem)] lg:w-[clamp(17rem,46vh,26rem)] ${active ? "opacity-100" : "translate-y-4 opacity-0"}`}
    />
  );
}
