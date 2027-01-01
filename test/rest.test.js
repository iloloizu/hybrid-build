import { describe, it, expect, beforeEach } from "vitest";
import { STORE, sset, backupJSON, restoreJSON } from "../src/storage.js";
import { restSec, setRestSec, fmtRest } from "../src/plan/rest.js";
import { afterLog } from "../src/plan/flow.js";

beforeEach(() => { for (const k of Object.keys(STORE)) delete STORE[k]; });
const E = [{ ss: null }, { ss: 1 }, { ss: 1 }];

describe("default rest", () => {
  it("is 2:00 until changed, then used after every set", () => {
    expect(restSec()).toBe(120);
    setRestSec(90);
    expect(afterLog(E, 0, restSec())).toEqual({ goTo: null, rest: 90 });
    expect(afterLog(E, 1, restSec())).toEqual({ goTo: 2, rest: 0 });
  });
  it("stays within 0:15 and 10:00 and ignores bad data", () => {
    expect(setRestSec(0)).toBe(15); expect(setRestSec(9999)).toBe(600);
    sset("prefs|rest", "abc"); expect(restSec()).toBe(120);
    expect(fmtRest(75)).toBe("1:15");
  });
  it("is kept in backups", () => {
    setRestSec(180); const f = backupJSON(); delete STORE.prefs;
    restoreJSON(f); expect(restSec()).toBe(180);
  });
});
