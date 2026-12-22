// Spotify-style mini player that appears under the CD on the back wall.
// Click ("pinch") the CD, or Tab to "Music player", to bring it up and start
// the music. Click the CD again, click elsewhere or press Esc to tuck it away. Controls: previous song, back 5 s, play/pause, forward 5 s,
// next song, and a seekable progress bar.
import { TRACKS, ARTIST } from "./sound.js";
import { popIn, popOut } from "./motion.js";

const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function createMiniPlayer({ el, opener, lofi, hero }) {
  const $ = (s) => el.querySelector(s);
  const title = $(".mini__title"), cur = $(".mini__cur"), dur = $(".mini__dur");
  const bar = $(".mini__bar"), fill = $(".mini__fill"), play = $(".mini__play");
  const idx = $(".mini__idx"), artist = $(".mini__artist");
  let open = false, raf = 0;

  function sync() {
    const t = lofi.track;
    title.textContent = t.title;
    artist.textContent = t.artist || ARTIST;
    idx.textContent = `${lofi.index + 1} / ${TRACKS.length}`;
    dur.textContent = fmt(t.length);
    play.setAttribute("aria-label", lofi.on ? "Pause" : "Play");
    play.classList.toggle("is-playing", lofi.on);
    el.classList.toggle("is-playing", lofi.on);
  }
  function tick() {
    const t = lofi.track, e = lofi.elapsed();
    cur.textContent = fmt(e);
    fill.style.width = `${(e / t.length) * 100}%`;
    bar.setAttribute("aria-valuenow", Math.round(e));
    bar.setAttribute("aria-valuemax", t.length);
    bar.setAttribute("aria-valuetext", `${fmt(e)} of ${fmt(t.length)}`);
    // keep it tucked under the floating disc as the room shifts
    const b = hero.discBox();
    el.style.left = `${b.cx}px`;
    el.style.top = `${b.bottom + 12}px`;
    if (open) raf = requestAnimationFrame(tick);
  }

  function show() {
    if (open) return;
    open = true;
    hero.setFloat(true);
    sync(); tick();
    popIn(el, { scale: 0.9, y: -12 });
    opener.setAttribute("aria-expanded", "true");
  }
  function hide() {
    if (!open) return;
    open = false;
    cancelAnimationFrame(raf);
    hero.setFloat(false);
    popOut(el);
    opener.setAttribute("aria-expanded", "false");
  }
  // a click anywhere outside the player (and not on the disc) closes it
  addEventListener("pointerdown", (e) => {
    if (open && !el.contains(e.target) && e.target !== opener && !hero.isOverDisc(e.clientX, e.clientY)) hide();
  });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && open) { hide(); opener.focus(); } });

  // controls
  $(".mini__prev").addEventListener("click", () => lofi.skip(-1));
  $(".mini__next").addEventListener("click", () => lofi.skip(1));
  $(".mini__back").addEventListener("click", () => lofi.seek(-5));
  $(".mini__fwd").addEventListener("click", () => lofi.seek(5));
  play.addEventListener("click", () => lofi.toggle());
  const seekAt = (clientX) => {
    const r = bar.getBoundingClientRect();
    lofi.seekTo(((clientX - r.left) / r.width) * lofi.track.length);
  };
  bar.addEventListener("pointerdown", (e) => { seekAt(e.clientX); bar.setPointerCapture(e.pointerId); });
  bar.addEventListener("pointermove", (e) => { if (bar.hasPointerCapture(e.pointerId)) seekAt(e.clientX); });
  bar.addEventListener("keydown", (e) => {
    const d = { ArrowLeft: -5, ArrowRight: 5 }[e.key];
    if (d) { e.preventDefault(); lofi.seek(d); }
  });
  lofi.onChange(sync);
  sync(); // fill in the first song straight away

  opener.addEventListener("click", () => { show(); play.focus(); });

  return {
    discClick() {
      if (open) return hide();
      show();
      if (!lofi.on) lofi.start();
    },
  };
}
