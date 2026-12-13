import { describe, expect, it } from "vitest";
import { extractJson, normalizeGrade, supportsEffort, supportsFallbacks } from "../../src/lib/grading.js";

describe("extractJson", () => {
  it("reads JSON wrapped in prose or code fences", () => {
    expect(extractJson('Hier die Bewertung:\n```json\n{"rating": "good"}\n```')).toEqual({ rating: "good" });
  });

  it("throws when there is no JSON", () => {
    expect(() => extractJson("Die Antwort ist richtig.")).toThrow(/kein JSON/);
  });
});

describe("normalizeGrade", () => {
  it("fills missing fields and derives correct from the rating", () => {
    expect(normalizeGrade({ rating: "easy" }, 2)).toEqual({
      rating: "easy", correct: true, reason: "", improve: "", feedback: "", explanation: "", rulesApplied: 2,
    });
    expect(normalizeGrade({ rating: "hard", reason: "Lücke" }).correct).toBe(false);
  });

  it.each([5, "richtig", "Good", undefined])("rejects rating %j", (rating) => {
    expect(() => normalizeGrade({ rating })).toThrow(/Ungültige Bewertung/);
  });
});

describe("model capabilities", () => {
  it("sends effort only to models that accept it", () => {
    expect(supportsEffort("claude-opus-5-5")).toBe(true);
    expect(supportsEffort("claude-sonnet-4-6")).toBe(true);
    expect(supportsEffort("claude-haiku-4-5")).toBe(false);
    expect(supportsEffort("claude-sonnet-4-5")).toBe(false);
  });

  it("uses server-side fallbacks only on the direct API", () => {
    expect(supportsFallbacks({ connection: "direct", model: "claude-opus-5-5" })).toBe(true);
    expect(supportsFallbacks({ connection: "proxy", model: "claude-opus-5-5" })).toBe(false);
    expect(supportsFallbacks({ connection: "direct", model: "claude-haiku-5-5" })).toBe(false);
  });
});
