// Motion (motion.dev, the framework-free version of Framer Motion) for the
// page's pop-ups and scroll reveals. Springs give the pops a little bounce;
// everything is skipped when the visitor prefers reduced motion.
import { animate, stagger, inView } from "motion";

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const pop = { type: "spring", bounce: 0.45, duration: 0.55 };

// show an element that uses the [hidden] attribute, springing in
export function popIn(el, from = { scale: 0.6, y: 14 }) {
  el.hidden = false;
  if (reduce) return Promise.resolve();
  return animate(el, { opacity: [0, 1], scale: [from.scale, 1], y: [from.y, 0] }, pop).finished;
}

// fade/shrink out, then set [hidden]
export async function popOut(el) {
  if (el.hidden) return;
  if (!reduce) await animate(el, { opacity: 0, scale: 0.88, y: 8 }, { duration: 0.25, ease: "easeIn" }).finished;
  el.hidden = true;
}

// stagger a list of items in (menus, chips)
export function staggerIn(items, delay = 0.04) {
  if (reduce || !items.length) return;
  animate(items, { opacity: [0, 1], y: [10, 0], scale: [0.92, 1] }, { ...pop, delay: stagger(delay) });
}

// reveal blocks as they scroll into view, once each
export function revealOnScroll(groups) {
  if (reduce) return;
  for (const { el, items } of groups) {
    if (!el) continue;
    const targets = items ? [...el.querySelectorAll(items)] : [el];
    if (!targets.length) continue;
    targets.forEach((t) => (t.style.opacity = "0"));
    inView(el, () => {
      animate(targets, { opacity: [0, 1], y: [28, 0] }, { type: "spring", bounce: 0.2, duration: 0.8, delay: stagger(0.06) });
    }, { amount: 0.2 });
  }
}
