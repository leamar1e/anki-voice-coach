import { describe, expect, it } from "vitest";
import { type ButtonKind, buttonMatches, subtractLines, tidyLines } from "../../src/lib/cardText";

describe("buttonMatches", () => {
  it.each<[ButtonKind, string]>([
    ["good", "Good"],
    ["good", "10m\nGood"],
    ["good", "<10m Good"],
    ["again", "<1m Again"],
    ["easy", "4d\nEasy"],
    ["hard", "1.5h Hard"],
    ["again", "Nochmal"],
    ["show", "Show Answer"],
    ["show", "Antwort zeigen"],
  ])("%s matches %j", (kind, label) => {
    expect(buttonMatches(kind, label)).toBe(true);
  });

  it("does not confuse the ease buttons", () => {
    expect(buttonMatches("good", "10m\nAgain")).toBe(false);
    expect(buttonMatches("easy", "Hard")).toBe(false);
    expect(buttonMatches("again", "Show Answer")).toBe(false);
  });
});

describe("tidyLines", () => {
  it("drops reveal hints from custom templates and collapses blank lines", () => {
    const raw = "  Was überwacht ein Monitor?  \nAntwort aufdecken →\n\n\n\nZugriff";
    expect(tidyLines(raw)).toBe("Was überwacht ein Monitor?\n\nZugriff");
  });
});

describe("subtractLines", () => {
  // Shape of a real AnkiWeb card without <hr id=answer>: the answer side
  // repeats the question, then adds the answer.
  const front = "Monitor\nWas ist ein Monitor in der Nebenläufigkeit?";
  const full = "Monitor\nWas ist ein Monitor in der Nebenläufigkeit?\nAntwort:\nEin Objekt, das gegenseitigen Ausschluss garantiert.\nNur ein Thread gleichzeitig.";

  it("keeps only the lines that were not on the question side", () => {
    expect(subtractLines(full, front)).toBe("Ein Objekt, das gegenseitigen Ausschluss garantiert.\nNur ein Thread gleichzeitig.");
  });

  it("returns everything when the front is empty", () => {
    expect(subtractLines("Orange Book\nTCSEC, 1983/85", "")).toBe("Orange Book\nTCSEC, 1983/85");
  });
});
