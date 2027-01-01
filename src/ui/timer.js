import { haptic, notifyAt, cancelNotify } from "../platform/index.js";
/* ---------- rest timer: "Rest 1:42 · skip" pill; tap to skip, −15 / +15 to adjust ----------
   Floats above the tab bar; the zoomed-in workout view shows its own inline copy via onRest(). */
let end = 0, total = 0, tick = null;
const subs = new Set();
const fmt = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
export const restLeft = () => Math.max(0, Math.round((end - Date.now()) / 1000));
export const restState = () => ({ left: restLeft(), total, text: fmt(restLeft()), pct: total ? Math.round(restLeft() / total * 100) : 0, on: !!tick });
export function onRest(fn) { subs.add(fn); return () => subs.delete(fn); }
export function startRest(sec) {
  total = sec; end = Date.now() + sec * 1000; notifyAt("rest", end, "Rest done", "Next set.");
  clearInterval(tick); tick = setInterval(draw, 250); draw();
}
export function stopRest() { cancelNotify("rest"); clearInterval(tick); tick = null; end = 0; draw(); }
// Add or take time from the rest that's running; the default in Settings stays as it is.
export function adjustRest(sec) {
  if (!tick) return;
  const left = restLeft() + sec;
  if (left <= 0) return stopRest();
  end = Date.now() + left * 1000; total = Math.max(total, left);
  notifyAt("rest", end, "Rest done", "Next set."); draw();
}
// Draw into el, updating in place so a tap is never lost to a redraw.
export function paintRest(el, st, small = false) {
  if (!el) return;
  if (!st.on) { el.innerHTML = ""; return; }
  if (!el.firstChild) {
    el.innerHTML = `<div class="restrow${small ? " sm" : ""}"><button class="restadj" data-adj="-15" aria-label="15 seconds less rest">−15</button><button class="restpill${small ? " sm" : ""}" aria-label="Rest timer, tap to skip"><i></i><span></span></button><button class="restadj" data-adj="15" aria-label="15 seconds more rest">+15</button></div>`;
    el.querySelector(".restpill").onclick = stopRest;
    el.querySelectorAll("[data-adj]").forEach(b => b.onclick = () => adjustRest(+b.dataset.adj));
  }
  el.querySelector("i").style.width = st.pct + "%";
  el.querySelector("span").textContent = `Rest ${st.text} · skip`;
}
function draw() {
  const el = document.getElementById("timer"), st = restState();
  if (el) { el.className = st.on ? "on" : ""; paintRest(el, st); }
  subs.forEach(fn => { try { fn(st); } catch (e) {} });
  if (st.on && st.left === 0) { clearInterval(tick); tick = null; haptic("alert"); setTimeout(() => { if (!tick) draw(); }, 0); }
}
