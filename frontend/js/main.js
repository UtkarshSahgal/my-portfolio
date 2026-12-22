import { profile, tapes } from "./data.js";
import { createHalftone } from "./halftone.js";
import { createTapes } from "./tapes.js";
import { LoFi } from "./sound.js";
import { createTheme } from "./theme.js";
import { popIn, popOut, staggerIn, revealOnScroll } from "./motion.js";
import { createMiniPlayer } from "./player-mini.js";
import { createChat } from "./chat.js";
import { inject } from "@vercel/analytics";

// Vercel Web Analytics: counts visits on the live site (see the project's Analytics tab)
inject();

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ───────── Fill content from data.js ───────── */
function fillContent() {
  const mail = `mailto:${profile.email}`;
  $("#heroFirst").textContent = profile.first;
  $("#heroLast").textContent = profile.last;
  $("#heroRole").textContent = `${profile.role} | ${profile.tagline}`;
  $("#year").textContent = `© ${new Date().getFullYear()}`;
  $("#footYear").textContent = new Date().getFullYear();

  const words = ["Late-night commits", "Full-stack", "Kubernetes", "LangGraph", "FastAPI", "React", "PostgreSQL", "Smooth deploys", "C++", "Docker"];
  $("#ticker").innerHTML = [...words, ...words].map((w) => `<span>${w}</span>`).join("");

  $("#skills").innerHTML = profile.skills
    .map((g) => `<div class="skill-group"><p class="mono">${g.group}</p><div class="chips">${g.items.map((i) => `<button type="button" class="chip" aria-pressed="false" data-use="${i.use.replace(/"/g, "&quot;")}">${i.name}</button>`).join("")}</div></div>`)
    .join("");

  const icon = (body) => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  const links = [
    { label: `Email ${profile.email}`, href: gmailCompose(), ext: true,
      svg: icon('<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>') },
    { label: `Call ${profile.phone}`, href: profile.phoneHref,
      svg: icon('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>') },
    { label: "LinkedIn", href: profile.linkedin, ext: true,
      svg: icon('<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/>') },
    { label: `Instagram @${profile.instagramHandle}`, href: profile.instagram, ext: true,
      svg: icon('<rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><path d="M17.5 6.5h.01"/>') },
    { label: "GitHub", href: profile.github, ext: true,
      svg: icon('<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>') },
    { label: "Download résumé (PDF)", href: profile.resume, dl: true,
      svg: icon('<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M12 18v-6"/><path d="m9 15 3 3 3-3"/>') },
  ];
  $("#contactList").innerHTML = links
    .map((l) => `<li><a class="social" href="${l.href}" aria-label="${l.label}" title="${l.label}" ${l.ext ? 'target="_blank" rel="noopener"' : ""} ${l.dl ? "download" : ""}>${l.svg}</a></li>`)
    .join("");
}

// a Gmail compose window addressed to me, optionally pre-filled
function gmailCompose(subject = "", body = "") {
  const q = new URLSearchParams({ view: "cm", fs: "1", to: profile.email });
  if (subject) q.set("su", subject);
  if (body) q.set("body", body);
  return `https://mail.google.com/mail/?${q}`;
}

/* ───────── Contact form: writes the message straight into Gmail ───────── */
function initContactForm() {
  const form = $("#mailForm");
  if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = form.name.value.trim(), from = form.email.value.trim(), msg = form.message.value.trim();
    if (!msg) { form.message.focus(); return; }
    const subject = `Hello from ${name || "your portfolio"}`;
    const body = `${msg}\n\n— ${name || "Someone"}${from ? ` (${from})` : ""}`;
    window.open(gmailCompose(subject, body), "_blank", "noopener");
    $("#mailNote").textContent = "Gmail opened in a new tab with your message, just hit Send.";
  });
}

/* ───────── Loader ───────── */
function runLoader(tasks) {
  const pctEl = $("#loaderPct");
  let done = 0;
  const total = tasks.length;
  tasks.forEach((t) => Promise.resolve(t).finally(() => done++));
  const minTime = reduceMotion ? 0 : 1400;
  const start = performance.now();
  return new Promise((resolve) => {
    const timer = setInterval(() => {
      const elapsed = performance.now() - start;
      // time-based so it never stalls, capped by how many assets are actually ready
      const pct = Math.min(done / total, minTime ? elapsed / minTime : 1) * 100;
      pctEl.textContent = `${Math.floor(pct)}%`;
      if (done === total && elapsed >= minTime) {
        clearInterval(timer);
        pctEl.textContent = "100%";
        setTimeout(resolve, 150);
      }
    }, 40);
  });
}

/* ───────── Custom cursor ───────── */
function initCursor() {
  const c = $("#cursor");
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  addEventListener("pointermove", (e) => {
    c.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    const big = e.target.closest?.("a, button, .spine, canvas.avatar__canvas, .player__stage");
    c.classList.toggle("is-big", !!big);
  });
}

/* ───────── Sound ───────── */
function initSound() {
  const btn = $("#soundBtn");
  const label = $(".sound__label", btn);
  const lofi = new LoFi();
  btn.addEventListener("click", () => lofi.toggle());
  // the top-bar button mirrors the player, whichever one started the music,
  // and remembers a visitor who turned it off
  lofi.onChange(() => {
    btn.setAttribute("aria-pressed", String(lofi.on));
    label.textContent = lofi.on ? "Sound on" : "Sound off";
    try { localStorage.setItem("us-sound", lofi.on ? "on" : "off"); } catch {}
  });

  // sound is on from the first visit. Browsers won't play audio before the
  // first interaction, so the music starts muted-by-the-browser and becomes
  // audible on the visitor's first tap, click or key press.
  let pref = null;
  try { pref = localStorage.getItem("us-sound"); } catch {}
  if (pref !== "off") {
    lofi.start();
    const wake = () => {
      lofi.unlock();
      if (lofi.ctx?.state === "running" || !lofi.on) ["pointerdown", "keydown", "touchend"].forEach((t) => removeEventListener(t, wake, true));
    };
    ["pointerdown", "keydown", "touchend"].forEach((t) => addEventListener(t, wake, true));
  }
  return lofi;
}

/* ───────── Navigation + avatar guide ───────── */
const lines = {
  home: [`hey, I'm ${profile.first} ✦ tap me to get around`, "pinch the CD on the wall for some beats", "slide the glass switch up top for night mode"],
  about: ["liner notes: the story so far", "tap a skill and I'll tell you how I use it"],
  tapes: ["pick a tape, I'll grab it for you", "hover a cassette and I'll reach for it"],
  contact: ["slide into my inbox", "résumé's right down there ↓"],
};

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const easeInOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

function scrollToY(y, ms) {
  const html = document.documentElement;
  html.style.scrollBehavior = "auto";
  if (!ms) { scrollTo(0, y); html.style.scrollBehavior = ""; return Promise.resolve(); }
  const from = scrollY, start = performance.now();
  return new Promise((res) => {
    const step = (now) => {
      const k = Math.min(1, (now - start) / ms);
      scrollTo(0, from + (y - from) * easeInOut(k));
      if (k < 1) requestAnimationFrame(step);
      else { html.style.scrollBehavior = ""; res(); }
    };
    requestAnimationFrame(step);
  });
}

function initNav(avatarPromise) {
  const bubble = $("#bubble");
  const menu = $("#avatarMenu");
  const canvas = $("#avatarCanvas");
  const avatarEl = $("#avatar");
  let avatar = null;
  let current = "home";
  let traveling = false;
  let walkX = 0;
  let bubbleTimer;

  const say = (text, ms = 4200) => {
    if (!$("#think").hidden) return; // don't talk over a thought
    bubble.textContent = text;
    bubble.classList.add("is-on");
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => bubble.classList.remove("is-on"), ms);
  };

  // slide the avatar's fixed box sideways while he walks
  const moveAvatar = async (x, ms, faceDir) => {
    if (Math.abs(x - walkX) < 4) return;
    avatar?.setWalking(true, faceDir ?? (x < walkX ? -1 : 1));
    avatarEl.style.transition = `transform ${ms}ms cubic-bezier(.45,0,.55,1), opacity .4s`;
    avatarEl.style.setProperty("--walk-x", `${x}px`);
    walkX = x;
    await wait(ms);
    avatar?.setWalking(false);
  };

  avatarPromise.then((a) => {
    avatar = a;
    if (!a) return;
    setTimeout(() => { a.wave(); say(lines.home[0], 5200); }, 600);
  });

  const toggleMenu = (force) => {
    const open = force ?? menu.hidden;
    menu.hidden = !open;
    if (open) staggerIn($$("a, button", menu));
    canvas.setAttribute("aria-expanded", String(open));
    if (open) { bubble.classList.remove("is-on"); avatar?.point(); }
  };
  canvas.addEventListener("click", () => toggleMenu());
  $("#chatOpen").addEventListener("click", () => toggleMenu(false));
  canvas.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleMenu(); }
  });
  document.addEventListener("click", (e) => {
    if (!menu.hidden && !e.target.closest(".avatar")) toggleMenu(false);
  });

  // firefighter-style travel: a rope drops from the top of the screen, he
  // grabs it, and either slides down it (going down the page) or gets hauled
  // up it (going up) while the page scrolls past
  const rope = $("#rope");
  let ropeY = 0;
  const tween = (ms, fn, ease = easeInOut) => new Promise((res) => {
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms);
      fn(ease(k));
      if (k < 1) requestAnimationFrame(step); else res();
    };
    requestAnimationFrame(step);
  });
  const setRopeY = (y) => { ropeY = y; avatarEl.style.setProperty("--rope-y", `${y}px`); };
  let grip = null; // where his hands are with ropeY = 0
  const drawRope = (len = 1) => {
    if (!grip) return;
    rope.style.left = `${grip.x}px`;
    rope.style.height = `${Math.max(0, (grip.y + ropeY + 6) * len)}px`;
  };

  async function travel(id) {
    const target = document.getElementById(id);
    const y = id === "home" ? 0 : target.getBoundingClientRect().top + scrollY;
    if (traveling || Math.abs(y - scrollY) < 4) return;
    traveling = true;
    const ms = reduceMotion || !avatar ? 0 : Math.max(1200, Math.min(2400, Math.abs(y - scrollY) * 0.55));
    if (!ms) {
      await scrollToY(y, 0);
    } else {
      const down = y > scrollY;
      say(down ? "sliding down ↓" : "pull me up! ↑", ms + 1400);
      await moveAvatar(0, 400, 1);
      avatarEl.style.transition = "opacity .4s";
      avatar.setHanging(true);
      for (let i = 0; i < 40 && avatar.hangLevel() < 0.97; i++) await wait(30); // arms up
      grip = avatar.gripPoint();
      rope.classList.add("is-on");
      await tween(420, (k) => drawRope(k));     // rope drops into his hands
      const top = -Math.max(0, grip.y - 150);   // haul him up toward the top edge
      if (down) {
        await tween(520, (k) => { setRopeY(top * k); drawRope(); });
        await Promise.all([scrollToY(y, ms), tween(ms, (k) => { setRopeY(top * (1 - k)); drawRope(); })]);
      } else {
        await Promise.all([scrollToY(y, ms), tween(ms, (k) => { setRopeY(top * k); drawRope(); })]);
        await tween(650, (k) => { setRopeY(top * (1 - k)); drawRope(); });
      }
      avatar.setHanging(false);
      await tween(380, (k) => drawRope(1 - k)); // rope whips back up
      rope.classList.remove("is-on");
    }
    current = id;
    $$(".sidenav a").forEach((a) => a.classList.toggle("is-active", a.dataset.nav === id));
    avatar?.arrive(id);
    say(lines[id][0]);
    traveling = false;
  }

  document.addEventListener("click", (e) => {
    const link = e.target.closest("[data-nav]");
    if (!link) return;
    e.preventDefault();
    const id = link.dataset.nav;
    toggleMenu(false);
    travel(id);
    history.replaceState(null, "", id === "home" ? location.pathname : `#${id}`);
  });

  const seen = {};
  const io = new IntersectionObserver(
    (entries) => {
      for (const en of entries) {
        if (!en.isIntersecting || traveling) continue;
        const id = en.target.dataset.section;
        if (id === current) continue;
        current = id;
        $$(".sidenav a").forEach((a) => a.classList.toggle("is-active", a.dataset.nav === id));
        const n = (seen[id] = (seen[id] ?? -1) + 1);
        setTimeout(() => {
          if (current !== id || traveling) return;
          avatar?.arrive(id);
          say(lines[id][n % lines[id].length]);
        }, 500);
      }
    },
    { rootMargin: "-45% 0px -45% 0px" }
  );
  $$("[data-section]").forEach((s) => io.observe(s));

  // cassette hooks: reach on hover, walk over + pick up on click
  const spinePoint = (spine) => {
    const r = spine.getBoundingClientRect();
    return { x: r.left + r.width * 0.72, y: r.top + r.height / 2 };
  };
  const tapeHooks = {
    onHover(spine) { avatar?.reach(spinePoint(spine)); },
    onLeave() { avatar?.release(); },
    async onPick(spine, tape) {
      if (!avatar || reduceMotion) return null;
      bubble.classList.remove("is-on");
      // walk left until his hand is next to the end of the spine
      const r = spine.getBoundingClientRect();
      const av = avatarEl.getBoundingClientRect();
      const baseLeft = av.left - walkX;
      const x = Math.min(0, r.right + 6 - av.width * 0.3 - baseLeft);
      await moveAvatar(x, Math.max(350, Math.min(1200, Math.abs(x - walkX) * 1.8)), -1);
      avatar.reach(spinePoint(spine));
      await wait(450);
      return avatar.grab(tape.colors[1]);
    },
    async onClosed() {
      avatar?.drop();
      await wait(300);
      await moveAvatar(0, 900, 1);
    },
  };

  // skills: tap a chip and he thinks about where he's used it
  const think = $("#think");
  let thinkTimer;
  const hideThink = () => {
    clearTimeout(thinkTimer);
    $$(".chip[aria-pressed=true]").forEach((c) => c.setAttribute("aria-pressed", "false"));
    if (think.hidden) return;
    avatar?.stopThinking();
    popOut(think);
  };
  $("#skills").addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    e.stopPropagation();
    if (chip.getAttribute("aria-pressed") === "true") return hideThink();
    clearTimeout(thinkTimer);
    $$(".chip[aria-pressed=true]").forEach((c) => c.setAttribute("aria-pressed", "false"));
    chip.setAttribute("aria-pressed", "true");
    bubble.classList.remove("is-on");
    menu.hidden = true;
    $("#thinkTitle").textContent = chip.textContent;
    $("#thinkText").textContent = chip.dataset.use;
    popIn(think);
    avatar?.think(7);
    thinkTimer = setTimeout(hideThink, 7000);
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".avatar")) hideThink(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") hideThink(); });

  return { say, tapeHooks, travel };
}

/* ───────── Boot ───────── */
async function boot() {
  fillContent();
  initCursor();
  initContactForm();
  const lofi = initSound();

  let avatarRef = null;
  const theme = createTheme({ root: $("#themeSwitch"), onChange: (m) => avatarRef?.setMix(m) });
  const fontsP = document.fonts?.ready ?? Promise.resolve();
  const avatarP = import("./avatar.js")
    .then((m) => m.createAvatar({ canvas: $("#avatarCanvas") }))
    .catch((err) => { console.warn("Avatar unavailable:", err); $("#avatar").style.display = "none"; return null; });

  avatarP.then((a) => { avatarRef = a; a?.setMix(theme.get()); });
  // hover the CD on the back wall: it lifts off and the player appears under it
  let mini = null;
  const hero = createHalftone({
    canvas: $("#heroCanvas"), hero: $("#home"), getPalette: theme.palette, reduceMotion,
    isPlaying: () => lofi.on,
    onDiscClick: () => mini?.discClick(),
  });
  mini = createMiniPlayer({ el: $("#miniPlayer"), opener: $("#heroPlay"), lofi, hero });

  const nav = initNav(avatarP);
  createTapes({ shelf: $("#shelf"), player: $("#player"), tapes, profile, reduceMotion, onOpen: () => lofi.blip(), ...nav.tapeHooks });
  createChat({ el: $("#chat"), opener: $("#chatOpen"), travel: nav.travel, getAvatar: () => avatarRef });

  revealOnScroll([
    { el: $("#about"), items: ".display, .chip-title, .skill-group" },
    { el: $("#tapes"), items: "h2, .tapes__hint, .shelf" },
    { el: $("#contact"), items: "h2, #contactList li" },
  ]);
  await runLoader([fontsP, avatarP]);
  $("#loader").classList.add("is-done");
  document.body.classList.remove("is-loading");
  requestAnimationFrame(() => document.body.classList.add("is-ready"));
}

boot();
