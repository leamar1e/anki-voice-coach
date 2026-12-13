import { describe, expect, it } from "vitest";
import { ASKING_COMMANDS, matchCommand, matchFeedback, normalize } from "../../src/lib/commands.js";

describe("normalize", () => {
  it("folds umlauts, ß and punctuation the way speech recognition varies them", () => {
    expect(normalize("Ich weiß es nicht!")).toBe("ich weiss es nicht");
    expect(normalize("  Nächste   Karte. ")).toBe("nachste karte");
    expect(normalize("„Erklär“")).toBe("erklar");
  });
});

describe("matchCommand", () => {
  it.each([
    ["Start", "start"],
    ["Pause.", "pause"],
    ["Keine Ahnung", "reveal"],
    ["ich weiß nicht", "reveal"],
    ["Rückseite vorlesen", "readback"],
    ["erklär mir das", "explain"],
    ["Okay", "confirm"],
    ["nächste Karte", "confirm"],
    ["stimmt nicht", "cancel"],
    ["nochmal", "rate:again"],
    ["bewerte schwer", "rate:hard"],
    ["gut", "rate:good"],
    ["Easy", "rate:easy"],
    ["hey Claude, start", "start"],
  ])("%s -> %s", (text, id) => {
    expect(matchCommand(text)).toBe(id);
  });

  it("only matches whole utterances, so answers are not swallowed", () => {
    expect(matchCommand("ich weiß nicht genau, aber Paris")).toBeNull();
    expect(matchCommand("gut erhaltene Mauern")).toBeNull();
    expect(matchCommand("Paris")).toBeNull();
  });

  it("does not let rating words count while an answer is expected", () => {
    expect(ASKING_COMMANDS).not.toContain("rate:good");
    expect(ASKING_COMMANDS).not.toContain("confirm");
    expect(ASKING_COMMANDS).toContain("reveal");
  });
});

describe("matchFeedback", () => {
  it("extracts the rule text after a trigger word", () => {
    expect(matchFeedback("Merk dir: die Jahreszahl ist egal")).toBe("die Jahreszahl ist egal");
    expect(matchFeedback("Claude, Feedback die Einheit muss nicht genannt werden"))
      .toBe("die Einheit muss nicht genannt werden");
  });

  it("ignores normal answers", () => {
    expect(matchFeedback("Paris ist die Hauptstadt")).toBeNull();
    expect(matchFeedback("merk dir: ab")).toBeNull();
  });
});
