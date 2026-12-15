import { describe, expect, it } from "vitest";
import { type Phase, canGo, canRate, createSession, routeInput } from "../../src/lib/session";

describe("createSession", () => {
  it("walks one card through all phases", () => {
    const s = createSession();
    const phases: Phase[] = ["asking", "grading", "confirming", "learning", "confirming", "rating", "asking"];
    for (const p of phases) {
      expect(s.go(p), `-> ${p}`).toBe(true);
    }
    expect(s.phase).toBe("asking");
  });

  it("refuses a second rating while the first is in flight", () => {
    const s = createSession();
    s.go("asking");
    s.go("grading");
    s.go("confirming");
    expect(s.go("rating")).toBe(true);
    expect(s.go("rating")).toBe(false);
  });

  it("drops a late grade once the user rated during grading", () => {
    const s = createSession();
    s.go("asking");
    s.go("grading");
    s.go("rating");
    expect(s.leave("grading", "confirming")).toBe(false);
    expect(s.phase).toBe("rating");
  });

  it("drops a late grade after a pause", () => {
    const s = createSession();
    s.go("asking");
    s.go("grading");
    s.go("idle");
    expect(s.leave("grading", "confirming")).toBe(false);
    expect(canGo("idle", "grading")).toBe(false);
  });

  it("can pause from every phase", () => {
    const path: Phase[] = ["asking", "grading", "confirming", "learning", "confirming", "rating"];
    for (let stop = 0; stop < path.length; stop++) {
      const s = createSession();
      path.slice(0, stop + 1).forEach((p) => s.go(p));
      expect(s.phase).toBe(path[stop]);
      expect(s.go("idle")).toBe(true);
    }
  });

  it("does not submit an answer twice", () => {
    const s = createSession();
    s.go("asking");
    expect(s.go("grading")).toBe(true);
    expect(s.go("grading")).toBe(false);
  });
});

describe("canRate", () => {
  it.each<[Phase, boolean]>([
    ["grading", true],
    ["confirming", true],
    ["asking", false],
    ["learning", false],
    ["rating", false],
    ["idle", false],
  ])("%s -> %s", (phase, ok) => {
    expect(canRate(phase)).toBe(ok);
  });
});

describe("routeInput", () => {
  it("treats rating words as the answer while asking", () => {
    expect(routeInput("asking", "gut")).toEqual({ kind: "answer" });
    expect(routeInput("asking", "Paris")).toEqual({ kind: "answer" });
  });

  it("still accepts navigation commands while asking", () => {
    expect(routeInput("asking", "keine Ahnung")).toEqual({ kind: "command", id: "reveal" });
    expect(routeInput("asking", "Pause")).toEqual({ kind: "command", id: "pause" });
  });

  it("takes typed text in asking as the answer, even a command word", () => {
    expect(routeInput("asking", "Pause", { typed: true })).toEqual({ kind: "answer" });
  });

  it("reads rating words as commands after grading", () => {
    expect(routeInput("confirming", "gut", { hasResult: true })).toEqual({ kind: "command", id: "rate:good" });
  });

  it("turns 'merk dir …' into feedback after grading", () => {
    expect(routeInput("confirming", "Merk dir: Jahreszahl egal", { hasResult: true }))
      .toEqual({ kind: "feedback", text: "Jahreszahl egal" });
    expect(routeInput("grading", "Merk dir: Jahreszahl egal", { hasResult: true })).toEqual({ kind: "ignore" });
  });

  it("takes any typed sentence after grading as feedback", () => {
    expect(routeInput("confirming", "das Land reicht", { typed: true, hasResult: true }))
      .toEqual({ kind: "feedback", text: "das Land reicht" });
    expect(routeInput("confirming", "okay", { typed: true, hasResult: true }))
      .toEqual({ kind: "command", id: "confirm" });
  });

  it("ignores chatter when nothing is expected", () => {
    expect(routeInput("idle", "hallo")).toEqual({ kind: "ignore" });
    expect(routeInput("idle", "Start")).toEqual({ kind: "command", id: "start" });
  });
});
