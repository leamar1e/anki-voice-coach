import { useSignal } from "@preact/signals";
import { listRules } from "../lib/claudeMd";
import { Button, Group } from "./controls";
import { claudeMd, updateClaudeMd } from "./store";

function downloadText(filename: string, text: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type: "text/markdown" }));
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function RuleList() {
  const rules = listRules(claudeMd.value);
  if (!rules.length) {
    return <p class="row empty-rules">Noch keine Regeln. Nach einer Bewertung „Merk dir: …“ sagen oder ins Panel tippen.</p>;
  }
  return (
    <ul class="rules">
      {rules.map((rule, i) => (
        <li key={i} class="row">
          <div class="row-label">
            <span>{rule.text}</span>
            {rule.card && <small>{rule.card}</small>}
          </div>
          <span class="chip">{rule.scope === "global" ? "Alle Karten" : "Diese Karte"}</span>
        </li>
      ))}
    </ul>
  );
}

// The learned rules from CLAUDE.md, as a list or as the raw Markdown.
export function RulesSection() {
  const editing = useSignal(false);
  // The editor works on a copy, so a rule Claude learns meanwhile in an
  // AnkiWeb tab cannot overwrite unsaved typing. Saved on blur.
  const draft = useSignal("");

  const toggleEditing = () => {
    if (!editing.value) draft.value = claudeMd.value;
    editing.value = !editing.value;
  };
  const count = listRules(claudeMd.value).length;

  const importFile = async (input: HTMLInputElement) => {
    const file = input.files?.[0];
    if (file) await updateClaudeMd(await file.text());
    input.value = "";
  };

  return (
    <Group
      title={`Gelernte Regeln · ${count}`}
      note="Claude formuliert aus Feedback wie „Merk dir: die Jahreszahl ist egal“ eine Regel und hält sich bei späteren Bewertungen daran."
      actions={
        <>
          <Button onClick={toggleEditing}>{editing.value ? "Als Liste anzeigen" : "Als Text bearbeiten"}</Button>
          <Button onClick={() => downloadText("CLAUDE.md", claudeMd.value)}>CLAUDE.md exportieren</Button>
          <label class="button">
            Importieren …
            <input type="file" accept=".md,text/markdown,text/plain" hidden onChange={(e) => importFile(e.currentTarget)} />
          </label>
        </>
      }
    >
      {editing.value ? (
        <textarea
          class="markdown"
          aria-label="CLAUDE.md bearbeiten"
          spellcheck={false}
          value={draft.value}
          onInput={(e) => (draft.value = e.currentTarget.value)}
          onChange={() => updateClaudeMd(draft.value)}
        />
      ) : (
        <RuleList />
      )}
    </Group>
  );
}
