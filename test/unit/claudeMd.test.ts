import { describe, expect, it } from "vitest";
import { CLAUDE_MD_TEMPLATE, appendRule, cardTitle, listRules, rulesBlock, rulesForCard } from "../../src/lib/claudeMd";

const FRONT = "Was ist das   Orange Book?\n(Sicherheit)";

describe("cardTitle", () => {
  it("collapses whitespace and caps the length", () => {
    expect(cardTitle(FRONT)).toBe("Was ist das Orange Book? (Sicherheit)");
    expect(cardTitle("x".repeat(300))).toHaveLength(160);
    expect(cardTitle(undefined)).toBe("");
  });
});

describe("appendRule", () => {
  it("adds a global rule under Allgemeine Regeln", () => {
    const md = appendRule(CLAUDE_MD_TEMPLATE, "global", FRONT, "Rechtschreibung   ist egal");
    expect(md).toContain("## Allgemeine Regeln\n- Rechtschreibung ist egal\n\n## Karten-Regeln");
  });

  it("creates a heading for a new card and reuses it for the next rule", () => {
    let md = appendRule(CLAUDE_MD_TEMPLATE, "card", FRONT, "Jahreszahl 1983/85 ist nicht nötig");
    md = appendRule(md, "card", FRONT, "TCSEC reicht als Name");
    expect(md.match(/### /g)).toHaveLength(1);
    expect(md).toContain("### Was ist das Orange Book? (Sicherheit)\n- Jahreszahl 1983/85 ist nicht nötig\n- TCSEC reicht als Name");
  });

  it("restores missing sections in a hand-edited file", () => {
    const md = appendRule("# Meine Regeln", "card", "Hauptstadt von Frankreich?", "Paris reicht");
    expect(md).toContain("## Allgemeine Regeln");
    expect(md).toContain("## Karten-Regeln\n\n### Hauptstadt von Frankreich?\n- Paris reicht");
  });
});

describe("rulesForCard", () => {
  const filled = appendRule(appendRule(appendRule(CLAUDE_MD_TEMPLATE, "global", FRONT, "Tippfehler ignorieren"),
    "card", FRONT, "Jahreszahl egal"), "card", "Andere Karte", "Nicht für Orange Book");

  it("returns global rules and only this card's rules", () => {
    expect(rulesForCard(filled, FRONT)).toEqual({ global: ["- Tippfehler ignorieren"], card: ["- Jahreszahl egal"] });
  });

  it("matches the card even when its whitespace differs", () => {
    expect(rulesForCard(filled, "Was ist das Orange Book? (Sicherheit)").card).toEqual(["- Jahreszahl egal"]);
  });

  it("returns empty lists for the template", () => {
    expect(rulesForCard(CLAUDE_MD_TEMPLATE, FRONT)).toEqual({ global: [], card: [] });
  });
});

describe("rulesBlock", () => {
  it("is empty without rules", () => {
    expect(rulesBlock({ global: [], card: [] })).toBe("");
  });

  it("lists card rules before global ones", () => {
    const block = rulesBlock({ global: ["- g"], card: ["- c"] });
    expect(block.indexOf("- c")).toBeLessThan(block.indexOf("- g"));
  });
});

describe("listRules", () => {
  it("lists global and card rules in document order", () => {
    const md = appendRule(appendRule(CLAUDE_MD_TEMPLATE, "global", FRONT, "Tippfehler ignorieren"), "card", FRONT, "Jahreszahl egal");
    expect(listRules(md)).toEqual([
      { scope: "global", card: null, text: "Tippfehler ignorieren" },
      { scope: "card", card: "Was ist das Orange Book? (Sicherheit)", text: "Jahreszahl egal" },
    ]);
  });

  it("skips bullets outside the rule sections of a hand-edited file", () => {
    const md = "# Notizen\n- keine Regel\n\n## Allgemeine Regeln\n* Sternchen zählt auch\n\n## Sonstiges\n- auch keine Regel";
    expect(listRules(md)).toEqual([{ scope: "global", card: null, text: "Sternchen zählt auch" }]);
  });

  it("is empty for the template", () => {
    expect(listRules(CLAUDE_MD_TEMPLATE)).toEqual([]);
  });
});
