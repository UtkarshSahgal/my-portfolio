// Fine-dot doodles scattered across the hero, and a dotted CD mounted on the
// back wall of the wireframe room, with a tonearm pin resting on it.
// Day: coffee, dumbbells, car, book, headphones, cheesecake, sandwich.
// Night: beer, chicken wings, a supercar, money, a watch.
// Each doodle is drawn with canvas paths, sampled into tiny two-colour dots,
// floats gently, drifts with the cursor (nearer doodles move more) and
// scatters away from it. Hovering the CD nudges it; clicking it lifts it off
// the wall and the page shows the music player under it.

// ── doodles, drawn in a 200×200 box. Red = outline colour, green = fill colour,
// blue = third colour, magenta = fourth colour (only some doodles use 3 and 4) ──
const LINE = "rgb(255,0,0)", FILL = "rgb(0,255,0)", C3 = "rgb(0,0,255)", C4 = "rgb(255,0,255)", HOLE = "#000";
const DOODLES = {
  coffee(g) {
    g.fillStyle = FILL; g.strokeStyle = LINE;
    g.beginPath(); g.moveTo(48, 78); g.lineTo(152, 78); g.lineTo(140, 160); g.quadraticCurveTo(100, 176, 60, 160); g.closePath();
    g.fill(); g.lineWidth = 9; g.stroke();                                              // cup
    g.beginPath(); g.arc(156, 108, 20, -1.3, 1.5); g.stroke();                          // handle
    g.beginPath(); g.ellipse(100, 172, 70, 12, 0, 0, Math.PI * 2); g.stroke();          // saucer
    g.lineWidth = 7;
    for (const x of [78, 100, 122]) {                                                   // steam
      g.beginPath(); g.moveTo(x, 64); g.bezierCurveTo(x - 12, 50, x + 12, 40, x, 22); g.stroke();
    }
  },
  dumbbell(g) {
    g.strokeStyle = LINE; g.fillStyle = FILL; g.lineWidth = 9;
    g.beginPath(); g.moveTo(52, 100); g.lineTo(148, 100); g.stroke();
    for (const s of [-1, 1]) {
      const cx = 100 + s * 62;
      g.beginPath(); g.roundRect(cx - 13, 52, 26, 96, 8); g.fill(); g.stroke();
      g.beginPath(); g.roundRect(cx + s * 22 - 8, 68, 16, 64, 6); g.fill(); g.stroke();
    }
  },
  car(g) {
    g.strokeStyle = LINE; g.fillStyle = FILL; g.lineWidth = 9;
    g.beginPath();
    g.moveTo(18, 132); g.lineTo(18, 112); g.quadraticCurveTo(20, 100, 40, 96);
    g.lineTo(62, 92); g.lineTo(84, 64); g.lineTo(138, 64); g.lineTo(162, 92);
    g.quadraticCurveTo(184, 96, 184, 112); g.lineTo(184, 132); g.closePath(); g.stroke();
    g.beginPath(); g.moveTo(72, 92); g.lineTo(90, 72); g.lineTo(108, 72); g.lineTo(108, 92); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(118, 92); g.lineTo(118, 72); g.lineTo(134, 72); g.lineTo(150, 92); g.closePath(); g.fill();
    wheels(g, [56, 148], 134, 20);
  },
  book(g) {
    g.strokeStyle = LINE; g.fillStyle = FILL; g.lineWidth = 9;
    g.beginPath(); g.moveTo(100, 62); g.quadraticCurveTo(66, 46, 24, 56); g.lineTo(24, 150); g.quadraticCurveTo(66, 140, 100, 156); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(100, 62); g.quadraticCurveTo(134, 46, 176, 56); g.lineTo(176, 150); g.quadraticCurveTo(134, 140, 100, 156); g.closePath(); g.fill(); g.stroke();
    g.lineWidth = 5;
    for (let i = 0; i < 4; i++) {
      const y = 80 + i * 16;
      g.beginPath(); g.moveTo(38, y); g.quadraticCurveTo(62, y - 6, 86, y + 2); g.stroke();
      g.beginPath(); g.moveTo(114, y + 2); g.quadraticCurveTo(138, y - 6, 162, y); g.stroke();
    }
  },
  headphones(g) {
    g.strokeStyle = LINE; g.fillStyle = FILL; g.lineWidth = 11;
    g.beginPath(); g.arc(100, 108, 68, Math.PI * 1.03, Math.PI * 1.97); g.stroke();
    for (const s of [-1, 1]) {
      g.beginPath(); g.roundRect(100 + s * 68 - 20, 98, 40, 64, 16); g.fill(); g.lineWidth = 9; g.stroke();
    }
  },
  cheesecake(g) {
    g.strokeStyle = LINE; g.fillStyle = FILL; g.lineWidth = 9;
    g.beginPath(); g.moveTo(24, 96); g.lineTo(150, 66); g.lineTo(176, 96); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(24, 96); g.lineTo(176, 96); g.lineTo(176, 150); g.lineTo(24, 150); g.closePath(); g.stroke();
    g.lineWidth = 14; g.beginPath(); g.moveTo(26, 142); g.lineTo(174, 142); g.stroke();
    g.fillStyle = LINE; g.beginPath(); g.ellipse(132, 58, 16, 18, 0.3, 0, Math.PI * 2); g.fill();
    g.fillStyle = FILL; g.beginPath(); g.moveTo(124, 42); g.lineTo(134, 34); g.lineTo(144, 44); g.closePath(); g.fill();
  },
  sandwich(g) {
    // a stacked club sandwich from the side: bread, tomato, lettuce, bread,
    // with a toothpick and an olive on top
    g.fillStyle = C4; g.beginPath(); g.roundRect(34, 122, 132, 18, 9); g.fill();                     // tomato
    g.fillStyle = C3; g.beginPath(); g.moveTo(22, 112);                                            // lettuce, frilly both sides
    for (let x = 22; x < 178; x += 17) g.quadraticCurveTo(x + 8.5, 98, x + 17, 112);
    g.lineTo(180, 124);
    for (let x = 180; x > 22; x -= 17) g.quadraticCurveTo(x - 8.5, 136, x - 17, 124);
    g.closePath(); g.fill();
    g.fillStyle = FILL; g.strokeStyle = LINE; g.lineWidth = 8;
    g.beginPath(); g.roundRect(24, 76, 152, 30, 13); g.fill(); g.stroke();                         // top slice
    g.beginPath(); g.roundRect(24, 138, 152, 30, 13); g.fill(); g.stroke();                        // bottom slice
    g.lineWidth = 6; g.beginPath(); g.moveTo(100, 30); g.lineTo(100, 96); g.stroke();             // toothpick
    g.fillStyle = C3; g.beginPath(); g.arc(100, 32, 12, 0, Math.PI * 2); g.fill();                // olive
    g.fillStyle = C4; g.beginPath(); g.arc(100, 32, 4.5, 0, Math.PI * 2); g.fill();               // pimento
  },

  // ── night ──
  beer(g) {
    g.strokeStyle = LINE; g.fillStyle = FILL; g.lineWidth = 9;
    g.beginPath(); g.roundRect(48, 66, 92, 112, 10); g.fill(); g.stroke();                 // glass of beer
    g.beginPath(); g.arc(142, 118, 26, -1.4, 1.4); g.stroke();                              // handle
    g.fillStyle = LINE;                                                                     // foam
    for (const [x, y, r] of [[60, 64, 16], [84, 56, 20], [110, 58, 18], [132, 66, 14]]) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = HOLE; for (const [x, y] of [[72, 140], [96, 112], [118, 150], [84, 96]]) { g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.fill(); } // bubbles
  },
  wings(g) {
    // two saucy drumettes, bone ends poking out
    for (const [cx, cy, a] of [[78, 92, -0.5], [124, 124, 0.4]]) {
      g.save(); g.translate(cx, cy); g.rotate(a);
      g.fillStyle = FILL; g.beginPath(); g.ellipse(-8, 0, 44, 30, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = LINE; g.lineWidth = 10; g.beginPath(); g.moveTo(30, 0); g.lineTo(62, 0); g.stroke();
      g.fillStyle = LINE; for (const dy of [-8, 8]) { g.beginPath(); g.arc(66, dy, 9, 0, Math.PI * 2); g.fill(); }
      g.restore();
    }
  },
  supercar(g) {
    // a low wedge supercar: sharp nose, long sloping roof, big rear wheel arch
    g.strokeStyle = LINE; g.fillStyle = FILL; g.lineWidth = 9;
    g.beginPath();
    g.moveTo(10, 128); g.lineTo(14, 116); g.lineTo(70, 100); g.lineTo(104, 78); g.lineTo(136, 78);
    g.lineTo(176, 100); g.lineTo(192, 104); g.lineTo(192, 128); g.closePath(); g.stroke();
    g.beginPath(); g.moveTo(84, 100); g.lineTo(108, 84); g.lineTo(132, 84); g.lineTo(156, 100); g.closePath(); g.fill(); // glass
    g.lineWidth = 6; g.beginPath(); g.moveTo(26, 120); g.lineTo(66, 110); g.stroke();                                // side intake line
    wheels(g, [50, 156], 128, 18);
  },
  money(g) {
    // a fanned stack of bills
    for (const [dx, dy, a] of [[-10, 8, -0.18], [8, -6, 0.1]]) {
      g.save(); g.translate(100 + dx, 104 + dy); g.rotate(a);
      g.fillStyle = FILL; g.strokeStyle = LINE; g.lineWidth = 8;
      g.beginPath(); g.roundRect(-74, -40, 148, 80, 8); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(0, 0, 24, 26, 0, 0, Math.PI * 2); g.stroke();
      g.fillStyle = LINE; g.font = "bold 40px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("$", 0, 2);
      for (const sx of [-56, 56]) { g.beginPath(); g.arc(sx, 0, 7, 0, Math.PI * 2); g.fill(); }
      g.restore();
    }
  },
  watch(g) {
    g.strokeStyle = LINE; g.fillStyle = FILL;
    g.fillStyle = LINE; g.beginPath(); g.roundRect(78, 18, 44, 50, 8); g.roundRect(78, 132, 44, 50, 8); g.fill(); // strap
    g.fillStyle = FILL; g.beginPath(); g.arc(100, 100, 46, 0, Math.PI * 2); g.fill();        // face
    g.lineWidth = 10; g.beginPath(); g.arc(100, 100, 48, 0, Math.PI * 2); g.stroke();       // bezel
    g.beginPath(); g.roundRect(146, 92, 14, 16, 3); g.fill(); g.stroke();                   // crown
    g.lineWidth = 7; g.lineCap = "round";
    g.beginPath(); g.moveTo(100, 100); g.lineTo(100, 70); g.moveTo(100, 100); g.lineTo(122, 112); g.stroke(); // hands
    g.fillStyle = LINE; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.beginPath(); g.arc(100 + Math.cos(a) * 36, 100 + Math.sin(a) * 36, i % 3 ? 2.5 : 4.5, 0, Math.PI * 2); g.fill(); }
  },
};
function wheels(g, xs, y, r) {
  for (const x of xs) {
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = HOLE; g.fill(); g.stroke();
    g.fillStyle = FILL; g.beginPath(); g.arc(x, y, r * 0.36, 0, Math.PI * 2); g.fill();
  }
}

// colours per doodle: [outline, fill]
const COLORS = {
  coffee: ["#b5562f", "#e9a86a"], dumbbell: ["#6f45d8", "#f2b33d"], car: ["#e0484f", "#2aa89b"],
  book: ["#1c8f6d", "#f6c453"], headphones: ["#3a5bd6", "#f27aa6"], cheesecake: ["#d9952e", "#e5484f"],
  sandwich: ["#b8652e", "#f3c56b", "#43b05c", "#e5484f"], // crust, bread, lettuce, tomato
  beer: ["#fff4d6", "#f5a623"], wings: ["#fbe9d2", "#ff6b2c"], supercar: ["#ffd60a", "#5ad7ff"],
  money: ["#3ee07f", "#b9f7cf"], watch: ["#f2c94c", "#e8eef7"],
};

// where they sit (fractions of the hero) and how big: clear of the name, the
// role line, the avatar and the CD on the back wall. Tiny repeats scatter it.
const DAY = [
  { kind: "coffee", x: 0.12, y: 0.25, s: 1, rot: -0.12 },
  { kind: "headphones", x: 0.32, y: 0.13, s: 0.9, rot: 0.1 },
  { kind: "sandwich", x: 0.5, y: 0.1, s: 0.8, rot: 0.04 },
  { kind: "car", x: 0.69, y: 0.15, s: 1.05, rot: -0.04 },
  { kind: "dumbbell", x: 0.88, y: 0.33, s: 0.95, rot: 0.35 },
  { kind: "book", x: 0.14, y: 0.5, s: 0.8, rot: 0.08 },
  { kind: "cheesecake", x: 0.86, y: 0.56, s: 0.8, rot: -0.08 },
  { kind: "sandwich", x: 0.47, y: 0.88, s: 0.45, rot: -0.3 },
  { kind: "coffee", x: 0.63, y: 0.9, s: 0.42, rot: 0.2 },
  { kind: "headphones", x: 0.06, y: 0.88, s: 0.42, rot: -0.2 },
];
const NIGHT = [
  { kind: "beer", x: 0.12, y: 0.25, s: 1, rot: -0.1 },
  { kind: "watch", x: 0.33, y: 0.12, s: 0.75, rot: 0.15 },
  { kind: "supercar", x: 0.68, y: 0.14, s: 1.2, rot: -0.03 },
  { kind: "money", x: 0.88, y: 0.33, s: 0.95, rot: 0.2 },
  { kind: "wings", x: 0.14, y: 0.5, s: 0.85, rot: 0.1 },
  { kind: "beer", x: 0.86, y: 0.56, s: 0.7, rot: 0.12 },
  { kind: "money", x: 0.47, y: 0.88, s: 0.45, rot: -0.25 },
  { kind: "wings", x: 0.63, y: 0.9, s: 0.42, rot: 0.3 },
  { kind: "watch", x: 0.06, y: 0.88, s: 0.42, rot: -0.2 },
];

export function createHalftone({ canvas, hero, getPalette, reduceMotion, isPlaying = () => false, onDiscClick }) {
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, dpr = 1, base = 100;
  let set = null, docs = [];
  let n = 0, x, y, vx, vy, owner, hx, hy, hr, hc;
  const mouse = { x: -9999, y: -9999 };
  const look = { x: 0, y: 0, tx: 0, ty: 0, active: false };
  const disc = { float: false, k: 0, spin: 0, cx: 0, cy: 0, r: 0, hover: false };
  let visible = true;
  const t0 = performance.now();

  // sample one doodle into fine dots: [x, y, radius, colour (0 outline / 1 fill)]
  function sample(kind, size, rot) {
    const S = 200, step = Math.max(2.4, size / 56);
    const cols = Math.ceil(size / step);
    const off = document.createElement("canvas");
    off.width = off.height = cols;
    const g = off.getContext("2d", { willReadFrequently: true });
    g.fillStyle = "#000"; g.fillRect(0, 0, cols, cols);
    g.translate(cols / 2, cols / 2); g.rotate(rot); g.scale(cols / S, cols / S); g.translate(-S / 2, -S / 2);
    g.lineCap = "round"; g.lineJoin = "round";
    DOODLES[kind](g);
    const d = g.getImageData(0, 0, cols, cols).data;
    const out = [];
    for (let j = 0; j < cols; j++) for (let i = 0; i < cols; i++) {
      const p = (j * cols + i) * 4, R = d[p] / 255, G = d[p + 1] / 255, B = d[p + 2] / 255;
      const L = Math.max(R, G, B);
      if (L < 0.3) continue;
      const c = R > 0.45 && B > 0.45 ? 3 : R >= G && R >= B ? 0 : G >= B ? 1 : 2;
      out.push((i - cols / 2) * step, (j - cols / 2) * step, step * (c === 0 ? 0.42 : 0.33) * Math.min(1, L + 0.2), c);
    }
    return out;
  }

  // (re)build the dots for the day or night set; new dots gather in from a loose cloud
  function buildSet(which) {
    set = which;
    const layout = which === "night" ? NIGHT : DAY;
    docs = [];
    const all = [];
    layout.forEach((L, di) => {
      if (W < 700 && L.s < 0.6) return; // phones: just the main ones
      const pts = sample(L.kind, base * L.s, L.rot);
      docs.push({ kind: L.kind, cx: L.x * W, cy: L.y * H, depth: 0.4 + L.s * 0.6, phase: di * 1.7 });
      for (let i = 0; i < pts.length; i += 4) all.push(docs.length - 1, pts[i], pts[i + 1], pts[i + 2], pts[i + 3]);
    });
    n = all.length / 5;
    owner = new Uint8Array(n); hx = new Float32Array(n); hy = new Float32Array(n); hr = new Float32Array(n); hc = new Uint8Array(n);
    x = new Float32Array(n); y = new Float32Array(n); vx = new Float32Array(n); vy = new Float32Array(n);
    for (let p = 0; p < n; p++) {
      owner[p] = all[p * 5]; hx[p] = all[p * 5 + 1]; hy[p] = all[p * 5 + 2]; hr[p] = all[p * 5 + 3]; hc[p] = all[p * 5 + 4];
      const D = docs[owner[p]];
      const a = Math.random() * Math.PI * 2, r = reduceMotion ? 0 : 60 + Math.random() * 120;
      x[p] = D.cx + hx[p] + Math.cos(a) * r; y[p] = D.cy + hy[p] + Math.sin(a) * r;
    }
  }

  function build() {
    const rect = hero.getBoundingClientRect();
    W = rect.width; H = rect.height;
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    base = Math.min(W * (W < 700 ? 0.2 : 0.11), H * 0.2);
    buildSet(set ?? ((getPalette().mix ?? 1) < 0.5 ? "night" : "day"));
  }

  // the back wall of the wireframe room (shifts a little with the cursor)
  const wall = () => {
    const bw = W * (W < 700 ? 0.72 : 0.52), bh = H * 0.5; // wider on phones so the CD is easy to tap
    return { x: (W - bw) / 2 + look.x * 18, y: H * 0.2 + look.y * 12, w: bw, h: bh };
  };

  function drawRoom(pal) {
    const { x: bx, y: by, w: bw, h: bh } = wall();
    ctx.strokeStyle = pal.line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.rect(bx, by, bw, bh);
    ctx.moveTo(0, 0); ctx.lineTo(bx, by);
    ctx.moveTo(W, 0); ctx.lineTo(bx + bw, by);
    ctx.moveTo(0, H); ctx.lineTo(bx, by + bh);
    ctx.moveTo(W, H); ctx.lineTo(bx + bw, by + bh);
    for (let i = 1; i < 6; i++) {
      const f = i / 6;
      ctx.moveTo(bx + bw * f, by + bh); ctx.lineTo(W * f, H);
      const yy = by + bh + (H - by - bh) * (f * f);
      const xl = bx - bx * (f * f), xr = bx + bw + (W - bx - bw) * (f * f);
      ctx.moveTo(xl, yy); ctx.lineTo(xr, yy);
    }
    ctx.stroke();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible) return;
    const t = (now - t0) / 1000;
    const pal = getPalette();
    // swap doodle sets when the slider crosses the middle (a little hysteresis)
    const mix = pal.mix ?? 1;
    if (set === "day" && mix < 0.45) buildSet("night");
    else if (set === "night" && mix > 0.55) buildSet("day");

    if (!look.active && !reduceMotion) { look.tx = Math.sin(t * 0.4) * 0.5; look.ty = Math.sin(t * 0.27) * 0.2; }
    look.x += (look.tx - look.x) * 0.06;
    look.y += (look.ty - look.y) * 0.06;

    ctx.clearRect(0, 0, W, H);
    drawRoom(pal);
    drawDisc(pal, now);

    const off = docs.map((D) => ({
      x: D.cx - look.x * 26 * D.depth,
      y: D.cy - look.y * 16 * D.depth + (reduceMotion ? 0 : Math.sin(t * 0.9 + D.phase) * 4 * D.depth),
    }));
    const R = W < 700 ? 50 : 80, R2 = R * R;
    const buckets = new Map();
    for (let p = 0; p < n; p++) {
      const o = off[owner[p]];
      let fx = (o.x + hx[p] - x[p]) * 0.06, fy = (o.y + hy[p] - y[p]) * 0.06;
      const dx = x[p] - mouse.x, dy = y[p] - mouse.y, d2 = dx * dx + dy * dy;
      if (d2 < R2 && !disc.hover) { const d = Math.sqrt(d2) || 1, f = (1 - d / R) * 4; fx += (dx / d) * f; fy += (dy / d) * f; }
      vx[p] = (vx[p] + fx) * 0.8; vy[p] = (vy[p] + fy) * 0.8;
      x[p] += vx[p]; y[p] += vy[p];
      const key = owner[p] * 4 + hc[p];
      let b = buckets.get(key); if (!b) buckets.set(key, (b = []));
      b.push(p);
    }
    for (const [key, arr] of buckets) {
      const cs = COLORS[docs[key >> 2].kind];
      ctx.fillStyle = cs[key & 3] ?? cs[1];
      ctx.beginPath();
      for (const p of arr) { ctx.moveTo(x[p] + hr[p], y[p]); ctx.arc(x[p], y[p], hr[p], 0, 6.2832); }
      ctx.fill();
    }
  }

  // a CD made of dots, centred on the back wall at 30% of its width. It turns
  // slowly, spins up while music plays, and lifts toward you when floated.
  let lastNow = 0;
  function drawDisc(pal, now) {
    const dt = lastNow ? Math.min(0.05, (now - lastNow) / 1000) : 0;
    lastNow = now;
    disc.k += ((disc.float ? 1 : disc.hover ? 0.22 : 0) - disc.k) * 0.12;
    const e = disc.k * disc.k * (3 - 2 * disc.k);
    disc.spin += dt * (reduceMotion ? 0 : isPlaying() ? 2.8 : 0.35);
    const w = wall();
    const r0 = w.w * 0.15;
    const r = r0 * (1 + 0.28 * e);
    const cx = w.x + w.w / 2, cy = w.y + w.h / 2 - e * r0 * 0.55;
    disc.cx = cx; disc.cy = cy; disc.r = r;

    // its shadow on the wall grows as it lifts off
    if (e > 0.01) {
      ctx.globalAlpha = 0.12 * e;
      ctx.fillStyle = "#000";
      ctx.beginPath(); ctx.ellipse(w.x + w.w / 2 + 6, w.y + w.h / 2 + 10, r0 * 1.02, r0 * 0.98, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
    const sqY = 1 - 0.12 * e * Math.abs(look.y), sqX = 1 - 0.12 * e * Math.abs(look.x); // a touch of tilt once floating
    const gap = Math.max(2.2, r / 15);
    const rings = Math.max(4, Math.floor((r * 0.84) / gap));
    const hole = r * 0.14, label = r * 0.38;
    const cols = [pal.dots[0], pal.dots[1], pal.dots[2], pal.hot];
    const buckets = [[], [], [], []];
    for (let ri = 0; ri < rings; ri++) {
      const rr = hole + ((r - hole) * (ri + 0.5)) / rings;
      const count = Math.max(6, Math.floor((Math.PI * 2 * rr) / gap));
      const inLabel = rr < label;
      const groove = ri % 3 === 2;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + disc.spin;
        const local = a - disc.spin;
        const sheen = Math.max(0, Math.cos(a + 2.3)) ** 6;
        let c;
        if (inLabel) c = Math.sin(local) > 0 ? 3 : 1;
        else c = sheen > 0.35 ? 0 : groove ? 2 : (Math.floor(local / (Math.PI / 3)) % 2 ? 1 : 2);
        const size = gap * (inLabel ? 0.42 : groove ? 0.26 : 0.36) * (1 + sheen * 0.6);
        buckets[c].push(cx + Math.cos(a) * rr * sqX, cy + Math.sin(a) * rr * sqY, size);
      }
    }
    if (e > 0.02) {
      const g = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 1.4);
      g.addColorStop(0, pal.spark); g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = 0.3 * e; ctx.fillStyle = g;
      ctx.fillRect(cx - r * 1.5, cy - r * 1.5, r * 3, r * 3);
      ctx.globalAlpha = 1;
    }
    buckets.forEach((b, ci) => {
      ctx.fillStyle = cols[ci];
      ctx.beginPath();
      for (let i = 0; i < b.length; i += 3) { ctx.moveTo(b[i] + b[i + 2], b[i + 1]); ctx.arc(b[i], b[i + 1], b[i + 2], 0, 6.2832); }
      ctx.fill();
    });
    drawArm(pal, cx, cy, r, dt);

    // "pinch me" above the disc while it rests on the wall
    const fade = 1 - Math.min(1, disc.k * 2);
    if (fade > 0.01) {
      ctx.globalAlpha = fade * (0.7 + 0.3 * Math.sin(now / 420));
      ctx.fillStyle = pal.dots[0];
      ctx.font = `500 ${Math.max(10, Math.round(r0 * 0.17))}px ${mono}`;
      ctx.textAlign = "center"; ctx.textBaseline = "bottom";
      ctx.fillText("PINCH ME", cx, cy - r - Math.max(10, r0 * 0.16));
      ctx.globalAlpha = 1;
    }
  }

  // the tonearm "pin": a pivot up and to the right of the disc and a dotted arm
  // whose needle sits in the grooves while music plays and swings off when paused
  const mono = getComputedStyle(document.documentElement).getPropertyValue("--mono").trim() || "monospace";
  let armA = 0;
  function drawArm(pal, cx, cy, r, dt) {
    const px = cx + r * 1.2, py = cy - r * 0.95;                  // pivot
    const len = Math.hypot(r * 1.2 - r * 0.55, r * 0.95 + r * 0.45);
    const rest = Math.atan2(cy - r * 0.62 - py, cx + r * 1.32 - px); // parked off the record
    const play = Math.atan2(cy + r * 0.45 - py, cx + r * 0.55 - px); // needle on the outer grooves
    const target = isPlaying() ? play : rest;
    armA = armA || rest;
    armA += (target - armA) * Math.min(1, dt * (reduceMotion ? 60 : 4));
    const ex = px + Math.cos(armA) * len, ey = py + Math.sin(armA) * len;
    // the arm, in dots
    const gap = Math.max(2.4, r / 16), steps = Math.floor(len / gap);
    ctx.fillStyle = pal.dots[0];
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, x0 = px + (ex - px) * t, y0 = py + (ey - py) * t, s = gap * 0.34;
      ctx.moveTo(x0 + s, y0); ctx.arc(x0, y0, s, 0, 6.2832);
    }
    ctx.fill();
    // pivot: a ring of dots and a solid hub
    const pr = r * 0.16;
    ctx.beginPath();
    for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.2832, x0 = px + Math.cos(a) * pr, y0 = py + Math.sin(a) * pr; ctx.moveTo(x0 + gap * 0.3, y0); ctx.arc(x0, y0, gap * 0.3, 0, 6.2832); }
    ctx.fill();
    ctx.fillStyle = pal.hot;
    ctx.beginPath(); ctx.arc(px, py, pr * 0.45, 0, 6.2832); ctx.fill();
    // headshell + needle
    ctx.save(); ctx.translate(ex, ey); ctx.rotate(armA);
    ctx.fillRect(-gap * 0.4, -gap * 1.6, gap * 3.2, gap * 3.2);
    ctx.restore();
  }

  const overDisc = (mx, my) => Math.hypot(mx - disc.cx, my - disc.cy) < disc.r * 1.05;
  hero.addEventListener("click", (e) => {
    const r = canvas.getBoundingClientRect();
    if (e.target.closest("a, button, .mini")) return;
    if (overDisc(e.clientX - r.left, e.clientY - r.top)) onDiscClick?.();
  });

  addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    if (mouse.y < 0 || mouse.y > H) { disc.hover = false; return; }
    look.active = true;
    look.tx = Math.max(-1, Math.min(1, (mouse.x - W / 2) / (W * 0.45)));
    look.ty = Math.max(-1, Math.min(1, (mouse.y - H * 0.35) / (H * 0.45)));
    const hit = overDisc(mouse.x, mouse.y);
    hero.style.cursor = hit ? "pointer" : "";
    disc.hover = hit;
  });
  hero.addEventListener("pointerleave", () => {
    mouse.x = mouse.y = -9999;
    disc.hover = false;
  });

  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(hero);
  let rt;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(build, 150); });
  build();
  requestAnimationFrame(frame);
  return {
    setFloat(on) { disc.float = on; },
    isOverDisc(clientX, clientY) { const r = canvas.getBoundingClientRect(); return overDisc(clientX - r.left, clientY - r.top); },
    // where the floating disc sits, so the player can tuck in under it
    discBox() { const w = wall(), r0 = w.w * 0.15; return { cx: w.x + w.w / 2, bottom: w.y + w.h / 2 - r0 * 0.55 + r0 * 1.28 }; },
  };
}
