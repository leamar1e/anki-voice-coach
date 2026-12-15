export const normalize = (s: string) =>
  s.toLowerCase().replace(/ß/g, "ss").normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/[.,!?;:"'„“]/g, "").replace(/\s+/g, " ").trim();

// A command must be the whole utterance, otherwise answers like "ich weiß
// nicht genau, aber …" would be swallowed.
const COMMANDS = [
  { id: "start", re: /^(start|starten|los|los gehts|lernen|session starten|fang an|beginnen)$/ },
  { id: "pause", re: /^(pause|stopp?|anhalten|aufhoren|beenden|mikro aus|ruhe)$/ },
  { id: "repeat", re: /^(vorlesen|nochmal vorlesen|wiederholen|frage wiederholen|frage nochmal|was war die frage|lies vor)$/ },
  { id: "reveal", re: /^(ich weiss (es )?nicht|weiss ich nicht|keine ahnung|keinen plan|aufdecken|antwort zeigen|losung( zeigen)?|zeig( mir)? die (antwort|losung)|passe|ich passe)$/ },
  { id: "readback", re: /^(ruckseite( vorlesen)?|antwort vorlesen|lies die (antwort|losung) vor|was ist die (antwort|losung))$/ },
  { id: "explain", re: /^(erklar(e|en)?( das| es| mir das)?|warum|wieso|erklarung|mehr dazu)$/ },
  { id: "confirm", re: /^(ok(ay)?|ja|passt|weiter|nachste( karte)?|bestatigen|einverstanden|richtig so|alles klar)$/ },
  { id: "cancel", re: /^(nein|stimmt nicht|korrektur|falsch bewertet|warte|moment)$/ },
  { id: "rate:again", re: /^((bewert(e|ung)|setze?|mach) )?(again|nochmal|neu)$/ },
  { id: "rate:hard", re: /^((bewert(e|ung)|setze?|mach) )?(hard|schwer|schwierig)$/ },
  { id: "rate:good", re: /^((bewert(e|ung)|setze?|mach) )?(good|gut)$/ },
  { id: "rate:easy", re: /^((bewert(e|ung)|setze?|mach) )?(easy|einfach|leicht)$/ },
  { id: "help", re: /^(hilfe|befehle|was kann ich sagen)$/ },
  { id: "settings", re: /^(einstellungen( offnen)?)$/ },
] as const;

export type CommandId = (typeof COMMANDS)[number]["id"];

// While an answer is expected, "ja" or "gut" may be the answer itself, so
// only these commands count then.
export const ASKING_COMMANDS: readonly CommandId[] = ["start", "pause", "repeat", "reveal", "help", "settings"];

export function matchCommand(text: string): CommandId | null {
  const n = normalize(text).replace(/^(hey |ok )?(claude|coach) /, "");
  return COMMANDS.find((c) => c.re.test(n))?.id ?? null;
}

const FEEDBACK_RE = /^\s*(?:hey |ok )?(?:claude[, ]+)?(?:merk(?:e)? dir|notiz|feedback|lerne?|regel|hinweis|korrektur)\s*[:,-]?\s+(.{3,})$/i;

// "Merk dir: die Jahreszahl ist egal" -> "die Jahreszahl ist egal"
export function matchFeedback(text: string): string | null {
  return text.match(FEEDBACK_RE)?.[1]?.trim() ?? null;
}
