/* ---------- default rest between sets ----------
   One number per person, stored with their other data so it follows them to every device. */
import { sget, sset } from "../storage.js";
import { REST_SEC } from "./flow.js";

const KEY = "prefs|rest";
export const REST_STEP = 15, REST_MIN = 15, REST_MAX = 600;
const clamp = n => Math.min(REST_MAX, Math.max(REST_MIN, Math.round(n / REST_STEP) * REST_STEP));
export function restSec() { const n = Number(sget(KEY)); return n > 0 ? clamp(n) : REST_SEC; }
export function setRestSec(n) { const v = clamp(n); sset(KEY, v); return v; }
export const fmtRest = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
