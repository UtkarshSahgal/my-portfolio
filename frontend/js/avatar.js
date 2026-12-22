// Bitmoji-style 3D avatar that guides you around the page.
// Look: light-brown skin, sharp jawline, curly hair down to the ears, black
// square glasses, broad shoulders. Day fit: baggy black
// hoodie, baggy acid-wash grey pants, black/white low-tops. Night fit: a dark
// suit with a white shirt, wine tie and black oxfords.
// Behaviour: R&B two-step idle, follows the cursor, slides down / is pulled
// up a rope between sections, walks to the shelf,
// reaches toward hovered cassettes and picks them up, and strikes a
// "thinking" pose when a skill is clicked.
import * as THREE from "three";

const SKIN = "#d9a57f";
const C = {
  hoodie: "#1a181d", rib: "#111014", string: "#dcd8de", hair: "#120d0c",
  white: "#f4f2ee", black: "#141316", sole: "#f7f5f0", glasses: "#08080a",
  suit: "#1d2232", lapel: "#262c40", shirt: "#f3f1ec", tie: "#6b1238", oxford: "#0c0b0d",
};
const BEAT = 72 / 60;
const R = 0.34; // head radius

// shape a sphere into a head: taller skull, defined jaw corners, narrow chin
function deformHead(pos, scale = 1) {
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).divideScalar(scale);
    let { x, y, z } = v;
    y *= 1.1;
    if (y < 0) {
      const t = Math.min(1, -y / (R * 1.1));
      // keep the cheeks wide, then a crisp jaw angle down to a narrower chin
      const wx = t < 0.42 ? 1 - 0.06 * (t / 0.42) : 0.94 - 0.4 * Math.pow((t - 0.42) / 0.58, 1.15);
      const wz = 1 - 0.22 * t * t;
      x *= wx; z *= wz;
      if (z > 0) z += R * 0.07 * t * t; // chin sits forward a touch
      if (t > 0.8) y = Math.max(y, -R * 1.02); // flat underside of the chin
    } else if (z < 0) {
      z *= 1.06; // fuller back of the skull
    }
    if (z > 0 && y > 0) z *= 0.96; // flatter forehead
    pos.setXYZ(i, x * scale, y * scale, z * scale);
  }
  pos.needsUpdate = true;
}

function faceTexture() {
  // equirectangular texture for the head sphere: the face is centred at u = 0.25
  const Wt = 2048, Ht = 1024, cx = 512;
  const c = document.createElement("canvas");
  c.width = Wt; c.height = Ht;
  const g = c.getContext("2d");
  g.fillStyle = SKIN; g.fillRect(0, 0, Wt, Ht);
  const ty = (frac) => frac * Ht; // theta as a fraction of PI

  // soft cheek warmth + under-jaw shading
  for (const dx of [-120, 120]) {
    const r = g.createRadialGradient(cx + dx, ty(0.62), 4, cx + dx, ty(0.62), 70);
    r.addColorStop(0, "rgba(205,110,95,.25)"); r.addColorStop(1, "rgba(205,110,95,0)");
    g.fillStyle = r; g.fillRect(0, 0, Wt, Ht);
  }
  const jaw = g.createLinearGradient(0, ty(0.74), 0, ty(0.86));
  jaw.addColorStop(0, "rgba(120,70,45,0)"); jaw.addColorStop(1, "rgba(120,70,45,.35)");
  g.fillStyle = jaw; g.fillRect(0, ty(0.74), Wt, ty(0.2));

  // thick, groomed brows
  g.fillStyle = "#1a1210";
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(cx + s * 40, ty(0.455));
    g.quadraticCurveTo(cx + s * 100, ty(0.425), cx + s * 158, ty(0.448));
    g.lineTo(cx + s * 154, ty(0.462));
    g.quadraticCurveTo(cx + s * 100, ty(0.445), cx + s * 42, ty(0.474));
    g.closePath(); g.fill();
  }
  // big Bitmoji eyes: white, dark-brown iris, catchlight, bold upper lash line
  for (const s of [-1, 1]) {
    const ex = cx + s * 104, ey = ty(0.525);
    g.fillStyle = "#fbf7f3";
    g.beginPath(); g.ellipse(ex, ey, 40, 22, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#3a2216"; g.beginPath(); g.arc(ex + s * -2, ey + 2, 17, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#120a07"; g.beginPath(); g.arc(ex + s * -2, ey + 2, 8, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#fff"; g.beginPath(); g.arc(ex + s * -2 + 6, ey - 5, 5, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#1b110c"; g.lineWidth = 7; g.lineCap = "round";
    g.beginPath(); g.ellipse(ex, ey, 40, 22, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
    g.strokeStyle = "rgba(90,50,35,.45)"; g.lineWidth = 3;
    g.beginPath(); g.ellipse(ex, ey + 2, 36, 20, 0, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
  }
  // nostrils (the nose itself is a 3D bump)
  g.fillStyle = "rgba(110,60,40,.55)";
  for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 16, ty(0.648), 8, 5, 0, 0, Math.PI * 2); g.fill(); }
  // mouth: calm closed smile
  g.fillStyle = "#b46a5f";
  g.beginPath();
  g.moveTo(cx - 62, ty(0.712));
  g.quadraticCurveTo(cx, ty(0.695), cx + 62, ty(0.712));
  g.quadraticCurveTo(cx, ty(0.745), cx - 62, ty(0.712));
  g.fill();
  g.strokeStyle = "#6e3530"; g.lineWidth = 5; g.lineCap = "round";
  g.beginPath(); g.moveTo(cx - 62, ty(0.712)); g.quadraticCurveTo(cx, ty(0.725), cx + 62, ty(0.71)); g.stroke();
  // light stubble shadow along the jaw
  g.fillStyle = "rgba(60,40,30,.12)";
  g.beginPath(); g.ellipse(cx, ty(0.78), 150, 60, 0, 0, Math.PI * 2); g.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function acidWashTexture() {
  const S = 256;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d");
  g.fillStyle = "#6f7178"; g.fillRect(0, 0, S, S);
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 55; i++) {
    const x = rnd() * S, y = rnd() * S, r = 10 + rnd() * 34;
    const grd = g.createRadialGradient(x, y, 0, x, y, r);
    grd.addColorStop(0, `rgba(205,207,213,${0.35 + rnd() * 0.4})`); grd.addColorStop(1, "rgba(205,207,213,0)");
    g.fillStyle = grd; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.strokeStyle = "rgba(40,42,48,.35)"; g.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    g.beginPath(); let x = rnd() * S, y = rnd() * S; g.moveTo(x, y);
    for (let k = 0; k < 4; k++) { x += (rnd() - 0.5) * 50; y += rnd() * 40; g.lineTo(x, y); }
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.5, 2);
  return tex;
}

function shadowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const grd = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  grd.addColorStop(0, "rgba(0,0,0,.5)"); grd.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export function createAvatar({ canvas }) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  camera.position.set(0, 1.45, 7.6);
  camera.lookAt(0, 1.25, 0);

  // lights blend between night (neon rims) and day (warm film sunlight)
  const hemi = new THREE.HemisphereLight("#ffe0f6", "#2a0b44", 1.35); scene.add(hemi);
  const key = new THREE.DirectionalLight("#fff3fb", 2.4); key.position.set(2.5, 3.5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight("#ff3dbd", 4.5); rim.position.set(-3, 2.5, -3); scene.add(rim);
  const rim2 = new THREE.DirectionalLight("#8a2be2", 4); rim2.position.set(3, 1.5, -2.5); scene.add(rim2);
  const LIGHTS = {
    night: { sky: "#ffe0f6", ground: "#2a0b44", hemi: 1.35, key: "#fff3fb", keyI: 2.4, rim: "#ff3dbd", rimI: 4.5, rim2: "#8a2be2", rim2I: 4 },
    dusk: { sky: "#ffd9c8", ground: "#4a1430", hemi: 1.45, key: "#ffe2c8", keyI: 2.6, rim: "#ff6a3d", rimI: 4, rim2: "#e0368a", rim2I: 3.4 },
    day: { sky: "#f2fffa", ground: "#4f7366", hemi: 1.6, key: "#ffffff", keyI: 2.7, rim: "#7fd3c4", rimI: 2.4, rim2: "#a9c4ff", rim2I: 2.0 },
  };
  let formal = null; // suit at night, hoodie by day
  const tmpA = new THREE.Color(), tmpB = new THREE.Color();
  const mixC = (target, a, b, m) => target.copy(tmpA.set(a)).lerp(tmpB.set(b), m);
  function setMix(mix) {
    const [N, D, m] = mix < 0.5 ? [LIGHTS.night, LIGHTS.dusk, mix * 2] : [LIGHTS.dusk, LIGHTS.day, mix * 2 - 1];
    const wantFormal = mix < 0.5;
    if (wantFormal !== formal) {
      // first call just dresses him; later changes get a quick spin
      if (formal === null || reduce) setOutfit(wantFormal);
      else play("change", 0.7, { to: wantFormal, swapped: false });
      formal = wantFormal;
    }
    mixC(hemi.color, N.sky, D.sky, m); mixC(hemi.groundColor, N.ground, D.ground, m); hemi.intensity = N.hemi + (D.hemi - N.hemi) * m;
    mixC(key.color, N.key, D.key, m); key.intensity = N.keyI + (D.keyI - N.keyI) * m;
    mixC(rim.color, N.rim, D.rim, m); rim.intensity = N.rimI + (D.rimI - N.rimI) * m;
    mixC(rim2.color, N.rim2, D.rim2, m); rim2.intensity = N.rim2I + (D.rim2I - N.rim2I) * m;
  }

  const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, ...extra });
  const skinMat = new THREE.MeshStandardMaterial({ color: SKIN, roughness: 0.55 });
  const hoodie = mat(C.hoodie, { roughness: 0.92 });
  const rib = mat(C.rib, { roughness: 0.95 });
  const pantsMat = new THREE.MeshStandardMaterial({ map: acidWashTexture(), roughness: 0.92 });
  const whiteMat = mat(C.white, { roughness: 0.5 });
  const blackMat = mat(C.black, { roughness: 0.45 });
  const mesh = (geo, m, parent, pos = [0, 0, 0], scale) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(...pos);
    if (scale) o.scale.set(...scale);
    parent.add(o);
    return o;
  };
  const pivot = (parent, pos) => { const g = new THREE.Group(); g.position.set(...pos); parent.add(g); return g; };
  const casual = [], suit = [], fabric = []; // fabric = meshes that swap hoodie ⇄ jacket cloth
  const suitMat = mat(C.suit, { roughness: 0.6 });
  const lapelMat = mat(C.lapel, { roughness: 0.35 });
  const shirtMat = mat(C.shirt, { roughness: 0.6 });
  const tieMat = mat(C.tie, { roughness: 0.4 });
  const oxfordMat = new THREE.MeshStandardMaterial({ color: C.oxford, roughness: 0.18, metalness: 0.1 });
  const only = (list, o) => (list.push(o), o);
  function setOutfit(f) {
    casual.forEach((o) => (o.visible = !f));
    suit.forEach((o) => (o.visible = f));
    fabric.forEach((o) => (o.material = f ? suitMat : hoodie));
  }

  const root = new THREE.Group(); scene.add(root);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.8), new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.005; scene.add(shadow);
  const body = pivot(root, [0, 0, 0]);

  // ── legs: baggy acid-wash pants that stack over the sneakers ──
  const legs = [-1, 1].map((s) => {
    const hip = pivot(body, [s * 0.19, 1.0, 0]);
    only(casual, mesh(new THREE.CylinderGeometry(0.2, 0.215, 0.84, 16), pantsMat, hip, [0, -0.42, 0]));
    only(casual, mesh(new THREE.TorusGeometry(0.2, 0.045, 8, 18), pantsMat, hip, [0, -0.8, 0.01])).rotation.x = Math.PI / 2;
    only(casual, mesh(new THREE.TorusGeometry(0.19, 0.04, 8, 18), pantsMat, hip, [0, -0.86, 0.02])).rotation.x = Math.PI / 2 + 0.15;
    // night: pressed suit trousers with a centre crease, and glossy oxfords
    only(suit, mesh(new THREE.CylinderGeometry(0.175, 0.15, 0.9, 16), suitMat, hip, [0, -0.45, 0]));
    only(suit, mesh(new THREE.BoxGeometry(0.008, 0.86, 0.01), lapelMat, hip, [0, -0.45, 0.165])).rotation.x = -0.03;
    const ox = only(suit, pivot(hip, [0, -0.94, 0.06]));
    mesh(new THREE.CapsuleGeometry(0.1, 0.26, 6, 14), oxfordMat, ox, [0, 0.0, 0.03], [1.05, 0.62, 1]).rotation.x = Math.PI / 2;
    mesh(new THREE.BoxGeometry(0.21, 0.035, 0.46), mat("#1a1412", { roughness: 0.5 }), ox, [0, -0.06, 0.03]);
    mesh(new THREE.BoxGeometry(0.06, 0.012, 0.1), mat("#2a2a2e", { roughness: 0.3 }), ox, [0, 0.06, 0.09]);
    const shoe = only(casual, pivot(hip, [0, -0.94, 0.06]));
    mesh(new THREE.CapsuleGeometry(0.125, 0.23, 6, 14), whiteMat, shoe, [0, 0.03, 0], [1.05, 0.72, 1]).rotation.x = Math.PI / 2;
    mesh(new THREE.BoxGeometry(0.27, 0.07, 0.52), mat(C.sole, { roughness: 0.4 }), shoe, [0, -0.06, 0.01]);
    mesh(new THREE.SphereGeometry(0.12, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), blackMat, shoe, [0, -0.01, 0.18], [1.08, 0.75, 0.9]).rotation.x = Math.PI / 2;
    mesh(new THREE.SphereGeometry(0.125, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), blackMat, shoe, [0, 0.0, -0.16], [1.05, 0.8, 0.8]).rotation.x = -Math.PI / 2;
    mesh(new THREE.BoxGeometry(0.265, 0.05, 0.2), blackMat, shoe, [0, 0.03, 0.0]);
    mesh(new THREE.BoxGeometry(0.1, 0.02, 0.16), whiteMat, shoe, [0, 0.105, 0.07]);
    return hip;
  });

  // ── torso: broad, a little muscular, in an oversized hoodie ──
  const torso = pivot(body, [0, 1.0, 0]);
  only(casual, mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.14, 18), rib, torso, [0, 0.04, 0], [1, 1, 0.72]));   // hem band
  only(suit, mesh(new THREE.CylinderGeometry(0.47, 0.48, 0.2, 18), suitMat, torso, [0, 0.02, 0], [1, 1, 0.72]));    // jacket skirt
  only(fabric, mesh(new THREE.CylinderGeometry(0.53, 0.46, 0.72, 18), hoodie, torso, [0, 0.46, 0], [1, 1, 0.7]));  // V-taper body
  only(fabric, mesh(new THREE.SphereGeometry(0.53, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), hoodie, torso, [0, 0.8, 0], [1, 0.32, 0.7])); // shoulder line
  [-1, 1].forEach((s) => only(fabric, mesh(new THREE.SphereGeometry(0.19, 16, 12), hoodie, torso, [s * 0.47, 0.76, 0], [1, 0.9, 0.95]))); // delts
  only(casual, mesh(new THREE.BoxGeometry(0.5, 0.22, 0.05), rib, torso, [0, 0.25, 0.33])).rotation.x = -0.06;      // kangaroo pocket
  // folds so it reads as baggy
  for (const [x, y] of [[-0.25, 0.35], [0.22, 0.42], [0.05, 0.18]]) {
    only(casual, mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 10, Math.PI), rib, torso, [x, y, 0.335])).rotation.z = Math.PI;
  }
  const hood = only(casual, mesh(new THREE.TorusGeometry(0.21, 0.11, 10, 20), hoodie, torso, [0, 0.9, -0.06], [1.08, 1, 0.9]));
  hood.rotation.x = Math.PI / 2 - 0.35;
  only(casual, mesh(new THREE.SphereGeometry(0.24, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), hoodie, torso, [0, 0.86, -0.22], [1.1, 0.9, 0.9])).rotation.x = -1.2;
  [-1, 1].forEach((s) => {
    only(casual, mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 6), mat(C.string), torso, [s * 0.075, 0.68, 0.335]));
    only(casual, mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.04, 6), whiteMat, torso, [s * 0.075, 0.53, 0.335]));
  });
  // suit front: white shirt V, wine tie, satin lapels, buttons, pocket square
  {
    const front = only(suit, pivot(torso, [0, 0, 0.335]));
    front.rotation.x = 0.07; // lean back with the taper of the chest
    const v = new THREE.Shape(); v.moveTo(-0.14, 0.9); v.lineTo(0.14, 0.9); v.lineTo(0, 0.42); v.closePath();
    mesh(new THREE.ShapeGeometry(v), shirtMat, front, [0, 0, 0.002]);
    mesh(new THREE.BoxGeometry(0.075, 0.07, 0.03), tieMat, front, [0, 0.84, 0.012]);
    const tieShape = new THREE.Shape(); tieShape.moveTo(-0.032, 0.81); tieShape.lineTo(0.032, 0.81); tieShape.lineTo(0.05, 0.5); tieShape.lineTo(0, 0.45); tieShape.lineTo(-0.05, 0.5); tieShape.closePath();
    mesh(new THREE.ExtrudeGeometry(tieShape, { depth: 0.012, bevelEnabled: false }), tieMat, front, [0, 0, 0.004]);
    [-1, 1].forEach((sd) => {
      const lap = new THREE.Shape();
      lap.moveTo(sd * 0.14, 0.9); lap.lineTo(sd * 0.21, 0.88); lap.lineTo(sd * 0.25, 0.66); lap.lineTo(sd * 0.17, 0.7); lap.lineTo(0, 0.4); lap.lineTo(sd * 0.02, 0.4); lap.closePath();
      mesh(new THREE.ExtrudeGeometry(lap, { depth: 0.014, bevelEnabled: false }), lapelMat, front, [0, 0, 0.001]);
    });
    for (const y of [0.36, 0.24]) mesh(new THREE.SphereGeometry(0.018, 8, 6), mat("#0a0a0c", { roughness: 0.3 }), front, [0.0, y, 0.004]);
    mesh(new THREE.BoxGeometry(0.1, 0.035, 0.02), shirtMat, front, [-0.3, 0.68, 0.004]).rotation.z = 0.15;
    only(suit, mesh(new THREE.TorusGeometry(0.128, 0.03, 8, 18), shirtMat, torso, [0, 0.9, 0.01])).rotation.x = Math.PI / 2 - 0.2; // collar
  }
  mesh(new THREE.CylinderGeometry(0.115, 0.125, 0.16, 14), skinMat, torso, [0, 0.93, 0]); // thicker neck

  // ── head ──
  const neck = pivot(torso, [0, 0.98, 0]);
  const headGeo = new THREE.SphereGeometry(R, 64, 48);
  deformHead(headGeo.attributes.position);
  headGeo.computeVertexNormals();
  const head = mesh(headGeo, new THREE.MeshStandardMaterial({ map: faceTexture(), roughness: 0.55 }), neck, [0, 0.36, 0]);
  // nose, ears
  mesh(new THREE.SphereGeometry(0.05, 16, 12), skinMat, head, [0, -0.07, R * 0.98], [0.8, 1.15, 0.9]);
  mesh(new THREE.SphereGeometry(0.03, 10, 8), skinMat, head, [0, -0.1, R * 1.02]);
  [-1, 1].forEach((s) => {
    mesh(new THREE.SphereGeometry(0.065, 14, 10), skinMat, head, [s * R * 0.97, -0.04, -0.01], [0.45, 1, 0.8]);
  });

  // glasses: square black frames sitting on the eyes, arms back to the ears.
  // A round pair is built too, hidden, for when a visitor asks for it.
  const glasses = pivot(head, [0, -0.025, R * 0.97]);
  const frameMat = new THREE.MeshStandardMaterial({ color: C.glasses, roughness: 0.25, metalness: 0.2 });
  const lensMat = new THREE.MeshStandardMaterial({ color: "#d8c9ff", transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.5 });
  const frames = { square: pivot(glasses, [0, 0, 0]), round: pivot(glasses, [0, 0, 0]) };
  frames.round.visible = false;
  [-1, 1].forEach((s) => {
    const ring = mesh(new THREE.TorusGeometry(0.078, 0.013, 6, 4), frameMat, frames.square, [s * 0.104, 0, 0.02], [1.28, 0.92, 1]);
    ring.rotation.z = Math.PI / 4;
    ring.rotation.y = s * -0.18;
    mesh(new THREE.CircleGeometry(0.074, 4), lensMat, frames.square, [s * 0.104, 0, 0.02], [1.28, 0.92, 1]).rotation.set(0, s * -0.18, Math.PI / 4);
    mesh(new THREE.TorusGeometry(0.075, 0.012, 6, 24), frameMat, frames.round, [s * 0.104, 0, 0.02]).rotation.y = s * -0.18;
    mesh(new THREE.CircleGeometry(0.071, 24), lensMat, frames.round, [s * 0.104, 0, 0.02]).rotation.y = s * -0.18;
    const arm = mesh(new THREE.BoxGeometry(0.013, 0.013, 0.32), frameMat, glasses, [s * 0.225, 0.02, -0.15]);
    arm.rotation.y = s * 0.1;
  });
  mesh(new THREE.BoxGeometry(0.05, 0.013, 0.013), frameMat, glasses, [0, 0.022, 0.035]);

  // hair: a close shell under the curls, ending at the ears
  const hairMat = mat(C.hair, { roughness: 0.9 });
  const shell = (radius, phiStart, phiLen, thetaStart, thetaLen, m) => {
    const geo = new THREE.SphereGeometry(radius, 48, 32, phiStart, phiLen, thetaStart, thetaLen);
    deformHead(geo.attributes.position, radius / R);
    geo.computeVertexNormals();
    return mesh(geo, m, head);
  };
  const shells = [
    // back + sides, ending just above the ears
    shell(R * 1.03, Math.PI / 2 + 0.72, Math.PI * 2 - 1.44, 0, Math.PI * 0.53, hairMat),
    // hairline across the forehead
    shell(R * 1.035, Math.PI / 2 - 0.8, 1.6, 0, Math.PI * 0.27, hairMat),
  ];
  // curls scattered over the parts of the head that keep(direction) allows;
  // lift makes them stand taller toward the crown
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  function curlMesh(total, keep, lift = 0) {
    const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), hairMat, total);
    let count = 0;
    while (count < total) {
      const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2;
      const r2 = Math.sqrt(1 - u * u);
      const d = new THREE.Vector3(r2 * Math.cos(th), u, r2 * Math.sin(th));
      if (!keep(d)) continue;
      const reachR = R * 1.08 + rnd() * 0.04 + Math.max(0, d.y - 0.3) * 0.08 + lift * d.y;
      const size = 0.045 + rnd() * 0.04;
      const pos = d.multiplyScalar(reachR);
      pos.y *= 1.1;
      if (pos.z > 0.15) pos.z += 0.03; // fringe tips forward
      q.setFromEuler(e.set(rnd() * 3, rnd() * 3, rnd() * 3));
      m4.compose(pos, q, new THREE.Vector3(size, size * (0.8 + rnd() * 0.4), size));
      im.setMatrixAt(count++, m4);
    }
    head.add(im);
    return im;
  }
  const faceClear = (d) => !(d.z > 0.5 && d.y < 0.55); // keep the forehead and face clear
  // tight curls all over the top and down the sides to the ears
  const curls = curlMesh(240, (d) => d.y >= 0.08 && faceClear(d));
  // mohawk: a tall strip of curls from the forehead over the crown
  const mohawk = curlMesh(120, (d) => Math.abs(d.x) < 0.17 && d.y > 0.2 && faceClear(d), 0.12);
  mohawk.visible = false;

  // ── arms: baggy sleeves over a strong frame. s = -1 is the viewer's left ──
  const arms = [-1, 1].map((s) => {
    const shoulder = pivot(torso, [s * 0.52, 0.74, 0]);
    only(fabric, mesh(new THREE.CapsuleGeometry(0.16, 0.34, 6, 14), hoodie, shoulder, [0, -0.26, 0]));
    const elbow = pivot(shoulder, [0, -0.52, 0]);
    only(fabric, mesh(new THREE.CapsuleGeometry(0.15, 0.24, 6, 14), hoodie, elbow, [0, -0.1, 0]));
    only(casual, mesh(new THREE.TorusGeometry(0.11, 0.04, 8, 14), rib, elbow, [0, -0.3, 0])).rotation.x = Math.PI / 2;
    only(suit, mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 14), shirtMat, elbow, [0, -0.31, 0]));
    const hand = mesh(new THREE.SphereGeometry(0.1, 14, 10), skinMat, elbow, [0, -0.42, 0], [0.9, 1.1, 0.75]);
    mesh(new THREE.CapsuleGeometry(0.03, 0.06, 4, 8), skinMat, elbow, [-s * 0.07, -0.38, 0.04]).rotation.z = -s * 0.6;
    return { shoulder, elbow, hand, s };
  });
  const tape = new THREE.Group();
  const tapeBody = mesh(new THREE.BoxGeometry(0.26, 0.17, 0.04), new THREE.MeshStandardMaterial({ color: "#ff3dbd", roughness: 0.4, emissive: "#ff3dbd", emissiveIntensity: 0.35 }), tape);
  mesh(new THREE.BoxGeometry(0.17, 0.06, 0.045), mat("#f6ecff"), tape, [0, 0.01, 0]);
  tape.position.set(0, -0.52, 0.08);
  tape.rotation.z = 0.2;
  tape.visible = false;
  arms[0].elbow.add(tape);

  setOutfit(false);

  // ── animation state ──
  const clock = new THREE.Clock();
  const look = { x: 0, y: 0, tx: 0, ty: 0 };
  const actions = {};
  const play = (name, dur, extra = {}) => (actions[name] = { start: clock.getElapsedTime(), dur, ...extra });
  const env = (a, t, rin = 0.3, rout = 0.35) => {
    if (!a) return 0;
    const p = t - a.start;
    if (p < 0 || p > a.dur) return 0;
    const k = Math.min(1, p / rin, (a.dur - p) / rout);
    return k * k * (3 - 2 * k);
  };
  // 0 → 1 → 0 over the whole action, for one-shot moves like a jump
  const arc = (a, t) => (a && t - a.start < a.dur ? Math.sin(Math.PI * Math.max(0, t - a.start) / a.dur) : 0);
  const lerp = (a, b, k) => a + (b - a) * k;
  const walk = { on: false, dir: -1, k: 0 };
  const reach = { target: null, k: 0, angle: 0 };
  const hang = { on: false, k: 0 };
  const ponder = { on: false, k: 0 }; // hand on his head while the chat answer is being thought up
  const HS_C = 1.35; // the handstand flips him around his middle, this high off the ground
  let grabT = -1;

  const toScreen = (obj) => {
    const v = new THREE.Vector3();
    obj.getWorldPosition(v);
    v.project(camera);
    const r = canvas.getBoundingClientRect();
    return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height };
  };

  addEventListener("pointermove", (ev) => {
    const r = canvas.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height * 0.2;
    look.tx = Math.max(-1, Math.min(1, (ev.clientX - cx) / (innerWidth * 0.5)));
    look.ty = Math.max(-1, Math.min(1, (ev.clientY - cy) / (innerHeight * 0.5)));
  });

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  addEventListener("resize", resize);
  new ResizeObserver(resize).observe(canvas);
  resize();

  let entered = false;
  play("enter", reduce ? 0.01 : 1.6);

  function tick() {
    requestAnimationFrame(tick);
    if (document.hidden) return;
    const t = clock.getElapsedTime();
    const amp = reduce ? 0.25 : 1;
    const beat = t * BEAT * Math.PI * 2;

    walk.k += ((walk.on ? 1 : 0) - walk.k) * 0.12;
    reach.k += ((reach.target ? 1 : 0) - reach.k) * 0.14;
    hang.k += ((hang.on ? 1 : 0) - hang.k) * 0.16;
    ponder.k += ((ponder.on ? 1 : 0) - ponder.k) * 0.12;
    const hangE = hang.k;
    const ponderE = ponder.k;
    const enterE = env(actions.enter, t);
    const waveE = env(actions.wave, t);
    const pointE = env(actions.point, t);
    const nodE = env(actions.nod, t);
    const thinkE = env(actions.think, t);
    const danceE = env(actions.dance, t, 0.5, 0.5);
    const handE = env(actions.handstand, t, 0.9, 0.9);
    const jumpE = arc(actions.jump, t);
    const walking = Math.max(walk.k, enterE);
    const dir = walk.k > 0.02 ? walk.dir : -1;

    if (!entered && actions.enter) {
      const p = Math.min(1, (t - actions.enter.start) / actions.enter.dur);
      root.position.x = Math.pow(1 - p, 3) * 1.6;
      if (p >= 1) entered = true;
    }

    const ch = actions.change;
    let spin = 0;
    if (ch) {
      const p = (t - ch.start) / ch.dur;
      if (p >= 0.5 && !ch.swapped) { setOutfit(ch.to); ch.swapped = true; }
      if (p >= 1) { if (!ch.swapped) setOutfit(ch.to); delete actions.change; }
      else spin = Math.PI * 2 * (p * p * (3 - 2 * p));
    }
    const sp = actions.spin;
    if (sp) {
      const p = Math.min(1, (t - sp.start) / sp.dur);
      if (p >= 1) delete actions.spin;
      else spin += Math.PI * 2 * (p * p * (3 - 2 * p));
    }

    // handstand: flip upside down around his middle so his hands land on the floor
    const flip = Math.PI * handE;
    root.rotation.z = flip;
    root.position.y = HS_C - HS_C * Math.cos(flip);
    if (entered) root.position.x = HS_C * Math.sin(flip);

    const calm = 1 - Math.max(walking, reach.k, thinkE, hangE, danceE, handE, ponderE);
    const sway = Math.sin(beat / 2) * amp * calm;
    body.position.x = sway * 0.05;
    body.rotation.z = sway * 0.035;
    body.position.y = -Math.abs(Math.sin(beat / 2)) * 0.025 * amp * calm;
    torso.rotation.z = -sway * 0.04;

    const w = t * 9.5;
    const faceY = lerp(lerp(lerp(lerp(lerp(0, -0.3, reach.k), 0.25, thinkE), dir * 1.15, walking), Math.PI + Math.sin(t * 1.8) * 0.25, hangE), Math.sin(beat / 2) * 0.5, danceE); // turns his back to grab the rope
    root.rotation.y = lerp(faceY, 0, handE) + spin;
    body.position.y += Math.abs(Math.sin(w)) * 0.07 * walking;
    body.position.y += -Math.abs(Math.sin(beat)) * 0.09 * danceE + jumpE * 0.75; // dance bounce, jump height
    const step = Math.sin(beat) * 0.35 * danceE; // dance: alternate knees on the beat
    legs[0].rotation.x = Math.sin(w) * 0.6 * walking + sway * 0.06 - 0.45 * hangE + step - 0.7 * jumpE - 0.3 * handE;   // knees up round the rope
    legs[1].rotation.x = -Math.sin(w) * 0.6 * walking - sway * 0.06 - 0.2 * hangE - step - 0.7 * jumpE + 0.3 * handE;
    legs[0].rotation.z = 0.12 * hangE; legs[1].rotation.z = -0.12 * hangE;
    torso.rotation.z += Math.sin(beat) * 0.12 * danceE;

    look.x += (look.tx - look.x) * 0.08;
    look.y += (look.ty - look.y) * 0.08;
    // thinking: gaze up and off to the side, toward the thought cloud
    neck.rotation.y = lerp(look.x * 0.6 * (1 - walking), -0.35, thinkE);
    neck.rotation.x = lerp(lerp(look.y * 0.3 + Math.max(0, Math.sin(beat)) * 0.06 * amp * calm, -0.32, thinkE), 0.15, hangE) + Math.sin(t * 8) * 0.12 * nodE;
    neck.rotation.x += Math.sin(beat * 2) * 0.1 * danceE - 0.2 * ponderE + 0.5 * handE; // head bob / look up while pondering / chin in so his head clears the floor
    neck.rotation.z = thinkE * 0.12 - ponderE * 0.15;
    torso.rotation.y = look.x * 0.15 * (1 - walking);

    if (reach.target) {
      const sh = toScreen(arms[0].shoulder);
      const dx = reach.target.x - sh.x, dy = reach.target.y - sh.y;
      let ang = Math.atan2(dx, dy);
      if (ang > 0.6) ang -= Math.PI * 2;
      reach.angle = Math.max(-3.3, Math.min(0.3, ang));
    }
    let grabLift = 0;
    if (grabT >= 0) {
      const p = (t - grabT) / 0.9;
      grabLift = p < 0.5 ? 0 : Math.min(1, (p - 0.5) / 0.4);
      tape.visible = p > 0.45;
    }

    for (const a of arms) {
      const s = a.s;
      let z = s * (0.14 + Math.sin(beat / 2 + (s > 0 ? Math.PI : 0)) * 0.03 * amp);
      let x = Math.sin(w + (s > 0 ? 0 : Math.PI)) * 0.55 * walking + sway * 0.05 * s;
      let ez = 0;
      let ex = -0.25 - 0.3 * walking;
      if (s < 0) {
        z = lerp(z, -2.55, waveE);
        ez = lerp(ez, Math.sin(t * 11) * 0.45, waveE);
        ex = lerp(ex, 0, waveE);
        z = lerp(z, -1.45, pointE);
        x = lerp(x, -0.35, pointE);
        ex = lerp(ex, -0.1, pointE);
        z = lerp(z, reach.angle, reach.k);
        x = lerp(x, -0.25, reach.k);
        ex = lerp(ex, 0, reach.k);
        z = lerp(z, -0.5, grabLift);
        x = lerp(x, -0.9, grabLift);
        ex = lerp(ex, -1.4, grabLift);
      } else {
        // thinking: hand up to the chin
        z = lerp(z, 0.35, thinkE);
        x = lerp(x, -1.15, thinkE);
        ex = lerp(ex, -2.2, thinkE);
        ez = lerp(ez, -0.35, thinkE);
        // pondering: hand resting on top of his head
        z = lerp(z, 2.85, ponderE);
        x = lerp(x, -0.15, ponderE);
        ex = lerp(ex, 0, ponderE);
        ez = lerp(ez, 1.0, ponderE);
      }
      // dance: arms pump up and down on the beat, out of step with each other
      z = lerp(z, s * (1.5 + Math.sin(beat + (s > 0 ? Math.PI : 0)) * 0.8), danceE);
      x = lerp(x, -0.3, danceE);
      ex = lerp(ex, -1.1 - Math.sin(beat) * 0.4, danceE);
      // handstand: arms straight overhead, onto the floor
      z = lerp(z, s * 2.95, handE);
      x = lerp(x, 0, handE);
      ex = lerp(ex, 0, handE);
      ez = lerp(ez, 0, handE);
      // jump: arms fly up
      z = lerp(z, s * 2.6, jumpE);
      // hanging: both hands overhead gripping the rope, one above the other
      z = lerp(z, s * (s < 0 ? 3.95 : 3.85), hangE);
      x = lerp(x, 0, hangE);
      ex = lerp(ex, s < 0 ? 0.05 : -0.12, hangE);
      a.shoulder.position.set(s * (0.52 - 0.06 * hangE), 0.74 + 0.2 * hangE, 0.05 * hangE); // shoulders hike up as he hangs
      ez = lerp(ez, 0, hangE);
      a.shoulder.rotation.set(x, 0, z);
      a.elbow.rotation.set(ex, 0, ez);
    }

    shadow.position.x = root.position.x + body.position.x;
    renderer.render(scene, camera);
  }
  tick();

  // ── changes a visitor asks for in the chat (options match the backend's AVATAR_OPTIONS) ──
  const paint = {
    hoodie: (c) => { hoodie.color.set(c); rib.color.set(c).multiplyScalar(0.7); },
    pants: (c) => pantsMat.color.set(c).multiplyScalar(1.5), // tints the acid wash
    shoes: (c) => whiteMat.color.set(c),
    suit: (c) => { suitMat.color.set(c); lapelMat.color.set(c).multiplyScalar(1.25); },
    tie: (c) => tieMat.color.set(c),
    hair: (c) => hairMat.color.set(c),
    glasses: (c) => frameMat.color.set(c),
  };
  function setHair(style) {
    shells.forEach((o) => (o.visible = style === "curly" || style === "short"));
    curls.visible = style === "curly";
    mohawk.visible = style === "mohawk";
  }
  function setGlasses(style) {
    glasses.visible = style !== "none";
    frames.square.visible = style !== "round";
    frames.round.visible = style === "round";
    lensMat.color.set(style === "shades" ? "#111014" : "#d8c9ff");
    lensMat.opacity = style === "shades" ? 0.88 : 0.16;
  }
  const moves = {
    dance: () => play("dance", 6),
    handstand: () => play("handstand", 4.5),
    jump: () => play("jump", 0.8),
    spin: () => play("spin", 1.1),
    wave: () => play("wave", 2.0),
    nod: () => play("nod", 1.0),
    point: () => play("point", 2.4),
    think: () => play("think", 4),
  };
  function apply({ outfit, hair, glasses: specs, colors = {}, action } = {}) {
    if (outfit && (outfit === "suit") !== formal) {
      formal = outfit === "suit";
      if (reduce) setOutfit(formal);
      else play("change", 0.7, { to: formal, swapped: false });
    }
    if (hair) setHair(hair);
    if (specs) setGlasses(specs);
    for (const [part, c] of Object.entries(colors)) paint[part]?.(c);
    if (action && !reduce) moves[action]?.();
  }

  return {
    apply,
    ponder(on) { ponder.on = on && !reduce; },
    wave: () => play("wave", 2.0),
    point: () => play("point", 2.4),
    nod: () => play("nod", 1.0),
    think: (dur = 6) => play("think", reduce ? 0.01 : dur),
    stopThinking() { if (actions.think) actions.think.dur = Math.min(actions.think.dur, clock.getElapsedTime() - actions.think.start + 0.35); },
    setMix,
    setWalking(on, d = -1) { walk.on = on && !reduce; walk.dir = d; },
    setHanging(on) { hang.on = on; },
    hangLevel: () => hang.k,
    // where the rope meets his hands, in page (viewport) pixels
    gripPoint() {
      const a = toScreen(arms[0].hand), b = toScreen(arms[1].hand);
      return { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) };
    },
    reach(pt) { reach.target = pt; look.tx = -0.7; look.ty = Math.max(-1, Math.min(1, (pt.y - innerHeight * 0.7) / (innerHeight * 0.5))); },
    release() { if (grabT < 0) reach.target = null; },
    grab(color) {
      tapeBody.material.color.set(color); tapeBody.material.emissive.set(color);
      grabT = clock.getElapsedTime();
      return new Promise((res) => setTimeout(() => res(toScreen(arms[0].hand)), reduce ? 0 : 820));
    },
    drop() { grabT = -1; tape.visible = false; reach.target = null; },
    arrive(id) {
      if (id === "tapes") play("point", 2.2);
      else if (id === "about") play("nod", 1.0);
      else play("wave", 2.0);
    },
  };
}
