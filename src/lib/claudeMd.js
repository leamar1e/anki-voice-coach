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

// The card's ### heading, also used to find its rules again.
export function cardTitle(front) {
  return String(front || "").replace(/\s+/g, " ").trim().slice(0, 160);
}

// Index of the first line after the section that starts at startIdx.
function sectionEnd(lines, startIdx) {
  const level = lines[startIdx].match(/^#+/)[0].length;
  for (let i = startIdx + 1; i < lines.length; i++) {
    const m = lines[i].match(/^(#+)\s/);
    if (m && m[1].length <= level) return i;
  }
  return lines.length;
}

// Insert lines at the end of a section, before its trailing blank lines.
function appendToSection(lines, startIdx, ...items) {
  let end = sectionEnd(lines, startIdx);
  while (end > startIdx + 1 && lines[end - 1].trim() === "") end--;
  lines.splice(end, 0, ...items);
}

const isBullet = (line) => /^\s*[-*•]/.test(line);
const isCardHeading = (line, title) => {
  const m = line.match(/^###\s+(.*)$/);
  return Boolean(m) && cardTitle(m[1]) === title;
};

export function rulesForCard(md, front) {
  const lines = md.split("\n");
  const title = cardTitle(front);
  const bulletsOf = (i) => lines.slice(i + 1, sectionEnd(lines, i)).filter(isBullet);
  const rules = { global: [], card: [] };
  lines.forEach((line, i) => {
    if (/^##\s+Allgemeine Regeln/i.test(line)) rules.global.push(...bulletsOf(i));
    if (isCardHeading(line, title)) rules.card.push(...bulletsOf(i));
  });
  return rules;
}

export function appendRule(md, scope, front, rule) {
  const bullet = `- ${rule.replace(/\s+/g, " ").trim()}`;
  const lines = md.split("\n");
  const find = (re) => lines.findIndex((l) => re.test(l));
  if (find(/^##\s+Allgemeine Regeln/i) < 0) lines.push("", "## Allgemeine Regeln", "");
  if (find(/^##\s+Karten-Regeln/i) < 0) lines.push("", "## Karten-Regeln", "");

  if (scope === "global") {
    appendToSection(lines, find(/^##\s+Allgemeine Regeln/i), bullet);
  } else {
    const title = cardTitle(front);
    const heading = lines.findIndex((l) => isCardHeading(l, title));
    if (heading >= 0) appendToSection(lines, heading, bullet);
    else appendToSection(lines, find(/^##\s+Karten-Regeln/i), "", `### ${title}`, bullet);
  }
  return lines.join("\n").replace(/\n{3,}/g, "\n\n");
}

// The part of the grading prompt that carries the rules for one card.
export function rulesBlock(rules) {
  if (!rules.global.length && !rules.card.length) return "";
  let s = "\n\nBEWERTUNGSREGELN DER LERNENDEN PERSON (aus ihrem früheren Feedback – haben Vorrang vor dem genauen Wortlaut der Rückseite):";
  if (rules.card.length) s += `\nFür genau diese Karte:\n${rules.card.join("\n")}`;
  if (rules.global.length) s += `\nFür alle Karten:\n${rules.global.join("\n")}`;
  return s;
}
