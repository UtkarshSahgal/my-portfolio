// Day ⇄ night blend driven by a liquid-glass slider. --mix on <html> goes
// from 0 (night: neon violet bedroom) to 1 (day: warm, grainy film photo of a
// yellow-walled room). Every colour in the CSS is a color-mix() on --mix, so
// the page fades continuously as the glass knob slides.

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lerpHex = (a, b, m) => {
  const A = hex(a), B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * m)).join(",")})`;
};

const NIGHT = { dots: ["#fbefff", "#ff6fd4", "#8f45ff"], hot: "#ff2fb4", line: [255, 61, 189, 0.22], spark: "#ffe6fa" };
const DUSK = { dots: ["#ffe2c4", "#ff6a3d", "#e0368a"], hot: "#ff8a3d", line: [255, 120, 80, 0.24], spark: "#fff0d0" };
const DAY = { dots: ["#12312b", "#0b7a6e", "#4c58c4"], hot: "#e8735a", line: [20, 70, 60, 0.18], spark: "#ffffff" };

// night → dusk → day, so the middle is a sunset instead of mud
function stops(m) { return m < 0.5 ? [NIGHT, DUSK, m * 2] : [DUSK, DAY, m * 2 - 1]; }

export function palette(m) {
  const [A, B, k] = stops(m);
  const l = A.line.map((v, i) => v + (B.line[i] - v) * k);
  return {
    // on the way to day the dots darken early so they never fade into the wall
    dots: A.dots.map((c, i) => lerpHex(c, B.dots[i], B === DAY ? Math.min(1, Math.max(0, (k - 0.2) * 2.2)) : k)),
    hot: lerpHex(A.hot, B.hot, k),
    line: `rgba(${l[0] | 0},${l[1] | 0},${l[2] | 0},${l[3]})`,
    spark: lerpHex(A.spark, B.spark, k),
    night: Math.max(0, 1 - m * 1.6),
    mix: m, // the hero swaps day/night doodles at the middle
  };
}

// displacement map for the lens: pixels bend toward the centre (magnify),
// strongest near the rim, like a thick glass droplet
function lensMap(size = 128) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  const img = g.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = (x / (size - 1)) * 2 - 1, ny = (y / (size - 1)) * 2 - 1;
      const r = Math.min(1, Math.hypot(nx, ny));
      const k = r < 1 ? 0.35 + 0.65 * Math.pow(r, 3) : 0;
      const i = (y * size + x) * 4;
      img.data[i] = Math.round(128 - nx * k * 127);
      img.data[i + 1] = Math.round(128 - ny * k * 127);
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return c.toDataURL();
}

export function createTheme({ root, onChange }) {
  let mix = 1;
  try { const s = localStorage.getItem("us-mix"); if (s !== null) mix = Math.min(1, Math.max(0, +s)); } catch {}

  // svg lens filter (used by Chromium's backdrop-filter; other browsers get plain frosted glass)
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("width", "0"); svg.setAttribute("height", "0"); svg.setAttribute("aria-hidden", "true");
  svg.style.position = "absolute";
  svg.innerHTML = `<filter id="glassLens" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feImage href="${lensMap()}" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map"/>
      <feDisplacementMap in="SourceGraphic" in2="map" scale="22" xChannelSelector="R" yChannelSelector="G"/>
    </filter>`;
  document.body.appendChild(svg);

  root.innerHTML = `
    <div class="glass" role="slider" tabindex="0" aria-label="Lighting: night to day" aria-valuemin="0" aria-valuemax="100">
      <span class="glass__track">
        <span class="glass__lbl">Night</span><span class="glass__lbl">Day</span>
      </span>
      <span class="glass__knob">
        <span class="glass__lens"></span>
        <svg class="glass__icon glass__moon" viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/></svg>
        <svg class="glass__icon glass__sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.5"/><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1"/></svg>
      </span>
    </div>`;
  const el = root.querySelector(".glass");
  const knob = root.querySelector(".glass__knob");

  const travel = () => el.clientWidth - knob.offsetWidth + 12; // knob overhangs the track by 6px each side

  function set(m, save = true) {
    mix = Math.min(1, Math.max(0, m));
    document.documentElement.style.setProperty("--mix", mix.toFixed(3));
    knob.style.transform = `translateX(${mix * travel() - 6}px)`;
    el.setAttribute("aria-valuenow", Math.round(mix * 100));
    el.setAttribute("aria-valuetext", mix > 0.66 ? "Day" : mix < 0.34 ? "Night" : "Dusk");
    if (save) try { localStorage.setItem("us-mix", mix); } catch {}
    onChange?.(mix);
  }

  // drag anywhere on the switch; a tap without dragging flips to the other end
  let drag = null;
  el.addEventListener("pointerdown", (e) => {
    el.setPointerCapture(e.pointerId);
    drag = { x0: e.clientX, m0: mix, moved: false };
    el.classList.add("is-dragging");
  });
  el.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x0;
    if (Math.abs(dx) > 3) drag.moved = true;
    if (drag.moved) set(drag.m0 + dx / travel());
  });
  const end = () => {
    if (!drag) return;
    el.classList.remove("is-dragging");
    if (!drag.moved) animateTo(mix > 0.5 ? 0 : 1);
    drag = null;
  };
  el.addEventListener("pointerup", end);
  el.addEventListener("pointercancel", end);
  el.addEventListener("keydown", (e) => {
    const k = { ArrowLeft: -0.1, ArrowDown: -0.1, ArrowRight: 0.1, ArrowUp: 0.1 }[e.key];
    if (k) { e.preventDefault(); set(mix + k); }
    else if (e.key === "Home") set(0);
    else if (e.key === "End") set(1);
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); animateTo(mix > 0.5 ? 0 : 1); }
  });

  function animateTo(target) {
    const from = mix, t0 = performance.now(), dur = 650;
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      set(from + (target - from) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  addEventListener("resize", () => set(mix, false));
  set(mix, false);
  return { get: () => mix, palette: () => palette(mix) };
}
