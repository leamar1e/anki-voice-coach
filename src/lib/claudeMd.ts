// Learned grading rules are one Markdown document:
//   ## Allgemeine Regeln   bullet list, applies to every card
//   ## Karten-Regeln
//   ### <card title>       bullet list, applies to that card only

export const CLAUDE_MD_TEMPLATE = `# CLAUDE.md – Bewertungsregeln für Anki Voice Coach

Diese Regeln hat Claude aus deinem Feedback gelernt. Sie haben Vorrang vor dem genauen Wortlaut der Karten.
Du kannst sie hier frei bearbeiten. Lass die Überschriften (##, ###) so stehen.

## Allgemeine Regeln

## Karten-Regeln
`;

export type RuleScope = "global" | "card";

export interface CardRules {
  global: string[];
  card: string[];
}

// One rule as the settings page lists it.
export interface Rule {
  scope: RuleScope;
  card: string | null;
  text: string;
}

const GLOBAL_HEADING = /^##\s+Allgemeine Regeln/i;
const CARDS_HEADING = /^##\s+Karten-Regeln/i;
const CARD_HEADING = /^###\s+(.*)$/;
const BULLET = /^\s*[-*•]\s*/;

const isBullet = (line: string) => BULLET.test(line);

// The card's ### heading, also used to find its rules again.
export function cardTitle(front: string | undefined): string {
  return String(front || "").replace(/\s+/g, " ").trim().slice(0, 160);
}

const isCardHeading = (line: string, title: string) => {
  const heading = line.match(CARD_HEADING)?.[1];
  return heading !== undefined && cardTitle(heading) === title;
};

const headingLevel = (line: string) => line.match(/^(#+)\s/)?.[1]?.length ?? 0;

// Index of the first line after the section that starts at startIndex.
function sectionEnd(lines: string[], startIndex: number): number {
  const level = headingLevel(lines[startIndex] ?? "");
  const next = lines.findIndex((line, i) => i > startIndex && headingLevel(line) > 0 && headingLevel(line) <= level);
  return next < 0 ? lines.length : next;
}

// Insert lines at the end of a section, before its trailing blank lines.
function appendToSection(lines: string[], startIndex: number, ...items: string[]) {
  let end = sectionEnd(lines, startIndex);
  while (end > startIndex + 1 && lines[end - 1]?.trim() === "") end--;
  lines.splice(end, 0, ...items);
}

export function rulesForCard(md: string, front: string): CardRules {
  const lines = md.split("\n");
  const title = cardTitle(front);
  const bulletsOf = (i: number) => lines.slice(i + 1, sectionEnd(lines, i)).filter(isBullet);
  const rules: CardRules = { global: [], card: [] };
  lines.forEach((line, i) => {
    if (GLOBAL_HEADING.test(line)) rules.global.push(...bulletsOf(i));
    if (isCardHeading(line, title)) rules.card.push(...bulletsOf(i));
  });
  return rules;
}

// Every rule in document order, for the settings page.
export function listRules(md: string): Rule[] {
  const rules: Rule[] = [];
  let scope: RuleScope | null = null;
  let card: string | null = null;
  for (const line of md.split("\n")) {
    if (GLOBAL_HEADING.test(line)) [scope, card] = ["global", null];
    else if (CARDS_HEADING.test(line)) [scope, card] = ["card", null];
    else if (CARD_HEADING.test(line) && scope === "card") card = line.match(CARD_HEADING)?.[1]?.trim() ?? null;
    else if (headingLevel(line) > 0) [scope, card] = [null, null];
    else if (isBullet(line) && scope) rules.push({ scope, card, text: line.replace(BULLET, "").trim() });
  }
  return rules;
}

export function appendRule(md: string, scope: RuleScope, front: string, rule: string): string {
  const bullet = `- ${rule.replace(/\s+/g, " ").trim()}`;
  const lines = md.split("\n");
  const find = (pattern: RegExp) => lines.findIndex((l) => pattern.test(l));
  if (find(GLOBAL_HEADING) < 0) lines.push("", "## Allgemeine Regeln", "");
  if (find(CARDS_HEADING) < 0) lines.push("", "## Karten-Regeln", "");

  if (scope === "global") {
    appendToSection(lines, find(GLOBAL_HEADING), bullet);
  } else {
    const title = cardTitle(front);
    const heading = lines.findIndex((l) => isCardHeading(l, title));
    if (heading >= 0) appendToSection(lines, heading, bullet);
    else appendToSection(lines, find(CARDS_HEADING), "", `### ${title}`, bullet);
  }
  return lines.join("\n").replace(/\n{3,}/g, "\n\n");
}

// The part of the grading prompt that carries the rules for one card.
export function rulesBlock(rules: CardRules): string {
  if (!rules.global.length && !rules.card.length) return "";
  let block = "\n\nBEWERTUNGSREGELN DER LERNENDEN PERSON (aus ihrem früheren Feedback – haben Vorrang vor dem genauen Wortlaut der Rückseite):";
  if (rules.card.length) block += `\nFür genau diese Karte:\n${rules.card.join("\n")}`;
  if (rules.global.length) block += `\nFür alle Karten:\n${rules.global.join("\n")}`;
  return block;
}
