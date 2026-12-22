// Cassette shelf: each project is a tape spine. Hovering one makes the avatar
// reach for it; clicking has the avatar pick it up, then the case flies out of
// his hand, spins to its cover, and can be dragged to read the back.

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function caseMarkup(t, i, profile) {
  const no = String(i + 1).padStart(2, "0");
  return `
    <div class="case__face case__front cover">
      <div class="cover__fold">${esc(t.title)}</div>
      <div class="cover__art">
        <div class="cover__photo" style="background-image:url('${esc(t.cover)}')"></div>
        <div class="cover__lamp"></div>
        <div class="cover__wrap"></div>
        <div class="cover__title">${esc(t.title)}<em>${esc(t.feat || t.label)}</em></div>
        <div class="cover__bottom"><span class="cover__sticker">${esc(t.hit || `Incl. ${t.tracks.length} tracks`)}</span><span class="mono">US-00${i + 1} · Stereo</span></div>
      </div>
    </div>
    <div class="case__face case__back back">
      <p class="mono" style="margin:0;color:var(--c2)">Tracklist</p>
      <h4>${esc(t.title)}</h4>
      <ol>${t.tracks.map((x) => `<li><span>${esc(x)}</span></li>`).join("")}</ol>
      <div class="back__foot">
        <p class="mono" style="margin:0">${esc(t.stack.join(" · "))}<br />℗ ${new Date().getFullYear()} · US-00${i + 1}</p>
        <span class="barcode" aria-hidden="true"></span>
      </div>
    </div>
    <div class="case__face case__side case__left">${esc(t.title)}<span>US-00${i + 1}</span></div>
    <div class="case__face case__side case__right"></div>
    <div class="case__face case__cap case__top"></div>
    <div class="case__face case__cap case__bottom"></div>`;
}

export function createTapes({ shelf, player, tapes, profile, reduceMotion, onOpen, onPick, onHover, onLeave, onClosed }) {
  const stage = player.querySelector("#stage");
  const box = player.querySelector("#case");
  const $ = (s) => player.querySelector(s);

  // build shelf
  shelf.innerHTML =
    tapes
      .map(
        (t, i) => `
      <button class="spine" type="button" data-i="${i}" style="--c1:${t.colors[0]};--c2:${t.colors[1]};--c3:${t.colors[2]}"
        aria-label="Open project: ${esc(t.title)}">
        <span class="spine__bar" aria-hidden="true"></span>
        <span class="spine__title">${esc(t.title)}<small>${esc(t.feat || t.label)}</small></span>
        <span class="spine__side mono">${t.label ? `<span class="spine__label">${esc(t.label)}</span>` : ""}<span class="spine__no">US-00${i + 1}</span></span>
      </button>`
      )
      .join("");

  const spines = [...shelf.querySelectorAll("button.spine")];
  let idx = -1;
  let open = false;
  let anim = null;
  let lastFocus = null;

  // rotation state driven by the render loop
  const rot = { x: 6, y: -18, vx: 0, vy: 0, tiltX: 0, tiltY: 0, dragging: false, live: false };
  const T = (o) =>
    `translate(${o.tx ?? 0}px, ${o.ty ?? 0}px) rotateZ(${o.rz ?? 0}deg) rotateY(${o.ry ?? 0}deg) rotateX(${o.rx ?? 0}deg) scale(${o.s ?? 1})`;

  function fill(i) {
    const t = tapes[i];
    box.style.setProperty("--c1", t.colors[0]);
    box.style.setProperty("--c2", t.colors[1]);
    box.style.setProperty("--c3", t.colors[2] || t.colors[1]);
    box.innerHTML = caseMarkup(t, i, profile);
    $("#playerLabel").textContent = `No.${String(i + 1).padStart(2, "0")}${t.label ? ` · ${t.label}` : ""}`;
    $("#playerTitle").textContent = t.title;
    $("#playerBlurb").textContent = t.blurb;
    $("#playerStack").textContent = t.stack.join(" · ");
    $("#playerLinks").innerHTML = t.links.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join("");
  }

  function openTape(i, origin) {
    if (open) return;
    open = true;
    idx = i;
    lastFocus = document.activeElement;
    fill(i);
    player.hidden = false;
    document.body.classList.add("player-open");
    document.documentElement.style.overflow = "hidden";
    const spine = spines[i];
    const sr = spine.getBoundingClientRect();
    spine.classList.add("is-out");
    onOpen?.();

    const cr = box.getBoundingClientRect();
    // fly out of the avatar's hand if we have it, otherwise straight off the shelf
    const ox = origin ? origin.x : sr.left + sr.width / 2, oy = origin ? origin.y : sr.top + sr.height / 2;
    const dx = ox - (cr.left + cr.width / 2);
    const dy = oy - (cr.top + cr.height / 2);
    const d = parseFloat(getComputedStyle(box).getPropertyValue("--d")) || 30;
    const s0 = origin ? 0.16 : Math.min(2.2, sr.height / d);
    rot.x = 6; rot.y = -18; rot.vx = rot.vy = 0; rot.live = false;
    const frames = [
      { transform: T({ tx: dx, ty: dy, rz: origin ? -20 : -90, ry: origin ? 40 : 90, rx: 0, s: s0 }) },
      { transform: T({ tx: dx * 0.35, ty: dy * 0.35 - 60, rz: -40, ry: 150, rx: 10, s: 1.15 }), offset: 0.45 },
      { transform: T({ rz: 0, ry: 342, rx: 6, s: 1 }) },
    ];
    anim?.cancel();
    anim = box.animate(frames, { duration: reduceMotion ? 1 : 1100, easing: "cubic-bezier(.22,1,.36,1)" });
    anim.onfinish = () => { rot.y = -18; rot.live = true; };
    $(".player__close").focus({ preventScroll: true });
  }

  function closeTape() {
    if (!open) return;
    rot.live = false;
    const sr = spines[idx].getBoundingClientRect();
    const cr = box.getBoundingClientRect();
    const dx = sr.left + sr.width / 2 - (cr.left + cr.width / 2);
    const dy = sr.top + sr.height / 2 - (cr.top + cr.height / 2);
    anim?.cancel();
    anim = box.animate(
      [
        { transform: T({ ry: rot.y, rx: rot.x }), opacity: 1 },
        { transform: T({ tx: dx, ty: dy, rz: -90, ry: 90, rx: 0, s: 0.9 }), opacity: 0 },
      ],
      { duration: reduceMotion ? 1 : 650, easing: "cubic-bezier(.5,0,.75,0)", fill: "forwards" }
    );
    player.querySelector(".player__backdrop").animate([{ opacity: 1 }, { opacity: 0 }], { duration: reduceMotion ? 1 : 650, fill: "forwards" });
    anim.onfinish = () => {
      player.hidden = true;
      player.querySelector(".player__backdrop").getAnimations().forEach((a) => a.cancel());
      anim.cancel();
      spines[idx].classList.remove("is-out");
      document.body.classList.remove("player-open");
      document.documentElement.style.overflow = "";
      open = false;
      (lastFocus || spines[idx]).focus({ preventScroll: true });
      onClosed?.();
    };
  }

  function swap(dir) {
    if (!open || !rot.live) return;
    rot.live = false;
    const next = (idx + dir + tapes.length) % tapes.length;
    const out = box.animate(
      [{ transform: T({ ry: rot.y, rx: rot.x }), opacity: 1 }, { transform: T({ tx: -dir * innerWidth * 0.5, ry: rot.y - dir * 70, rx: 4, s: 0.85 }), opacity: 0 }],
      { duration: reduceMotion ? 1 : 380, easing: "cubic-bezier(.5,0,.75,0)", fill: "forwards" }
    );
    out.onfinish = () => {
      spines[idx].classList.remove("is-out");
      idx = next;
      spines[idx].classList.add("is-out");
      fill(idx);
      out.cancel();
      onOpen?.();
      rot.x = 6; rot.y = -18; rot.vy = 0;
      anim = box.animate(
        [{ transform: T({ tx: dir * innerWidth * 0.5, ry: -18 + dir * 70, rx: 4, s: 0.85 }), opacity: 0 }, { transform: T({ ry: -18, rx: 6 }), opacity: 1 }],
        { duration: reduceMotion ? 1 : 620, easing: "cubic-bezier(.22,1,.36,1)" }
      );
      anim.onfinish = () => (rot.live = true);
    };
  }

  // drag to spin + pointer tilt
  let lastX = 0, lastY = 0;
  stage.addEventListener("pointerdown", (e) => {
    if (!rot.live || e.button > 0) return;
    e.preventDefault();
    rot.dragging = true; lastX = e.clientX; lastY = e.clientY;
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener("pointermove", (e) => {
    const r = stage.getBoundingClientRect();
    rot.tiltY = ((e.clientX - r.left) / r.width - 0.5) * 16;
    rot.tiltX = -((e.clientY - r.top) / r.height - 0.5) * 12;
    if (!rot.dragging) return;
    rot.vy = (e.clientX - lastX) * 0.45;
    rot.vx = -(e.clientY - lastY) * 0.2;
    rot.y += rot.vy; rot.x = Math.max(-35, Math.min(35, rot.x + rot.vx));
    lastX = e.clientX; lastY = e.clientY;
  });
  const end = () => (rot.dragging = false);
  stage.addEventListener("pointerup", end);
  stage.addEventListener("pointercancel", end);

  let t0 = performance.now();
  (function loop(now) {
    requestAnimationFrame(loop);
    if (!rot.live) return;
    const t = (now - t0) / 1000;
    if (!rot.dragging) {
      rot.vy *= 0.92; rot.vx *= 0.9;
      rot.y += rot.vy; rot.x += rot.vx;
      // settle onto whichever face (front or back) is nearer
      if (Math.abs(rot.vy) < 0.6) {
        const base = -18;
        const k = Math.round((rot.y - base) / 180);
        rot.y += (base + k * 180 - rot.y) * 0.06;
      }
      rot.x += (6 - rot.x) * 0.05;
    }
    const float = reduceMotion ? 0 : Math.sin(t * 1.4) * 8;
    const ry = rot.y + (rot.dragging ? 0 : rot.tiltY);
    const rx = rot.x + (rot.dragging ? 0 : rot.tiltX);
    box.style.transform = T({ ty: float, ry, rx });
    box.style.setProperty("--gloss", `${100 + ry * 1.4}deg`);
  })(t0);

  let busy = false;
  shelf.addEventListener("click", async (e) => {
    const s = e.target.closest("button.spine");
    if (!s || busy || open) return;
    busy = true;
    const i = +s.dataset.i;
    s.classList.add("is-grabbed");
    const origin = onPick ? await onPick(s, tapes[i]) : null;
    s.classList.remove("is-grabbed");
    openTape(i, origin);
    busy = false;
  });
  for (const s of spines) {
    const enter = () => !busy && !open && onHover?.(s);
    const leave = () => !busy && !open && onLeave?.(s);
    s.addEventListener("pointerenter", enter);
    s.addEventListener("pointerleave", leave);
    s.addEventListener("focus", enter);
    s.addEventListener("blur", leave);
  }
  player.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeTape(); });
  $("#prevTape").addEventListener("click", () => swap(-1));
  $("#nextTape").addEventListener("click", () => swap(1));
  addEventListener("keydown", (e) => {
    if (!open) return;
    if (e.key === "Escape") closeTape();
    else if (e.key === "ArrowRight") swap(1);
    else if (e.key === "ArrowLeft") swap(-1);
    else if (e.key === "Tab") {
      // keep focus inside the dialog
      const f = [...player.querySelectorAll("button, a[href]")];
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
}
