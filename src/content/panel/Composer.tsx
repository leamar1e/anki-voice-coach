import { useSignal } from "@preact/signals";
import { ArrowUp } from "lucide-preact";
import type { Phase } from "../../lib/session";

interface ComposerProps {
  phase: Phase;
  onTyping: () => void;
  onFocus: () => void;
  onSubmit: (text: string) => void;
}

// AnkiWeb reacts to space and 1–4 on the document, so typed keys stay here.
const keepKeysInField = (event: KeyboardEvent) => event.stopPropagation();

// A text field for answers, feedback and commands. It grows with its text
// (CSS field-sizing); Enter sends, Shift+Enter adds a line.
export function Composer({ phase, onTyping, onFocus, onSubmit }: ComposerProps) {
  const text = useSignal("");

  const submit = () => {
    const value = text.value.trim();
    text.value = "";
    if (value) onSubmit(value);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    keepKeysInField(event);
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <div class="composer">
      <textarea
        rows={1}
        aria-label="Antwort oder Feedback tippen"
        placeholder={phase === "confirming" ? "Feedback an Claude oder Befehl …" : "Antwort tippen …"}
        value={text.value}
        onInput={(event) => {
          text.value = event.currentTarget.value;
          onTyping();
        }}
        onFocus={onFocus}
        onKeyDown={onKeyDown}
        onKeyUp={keepKeysInField}
        onKeyPress={keepKeysInField}
      />
      <button type="button" class="send" aria-label="Abschicken (Enter)" title="Abschicken (Enter)" disabled={!text.value.trim()} onClick={submit}>
        <ArrowUp size={16} strokeWidth={2.5} aria-hidden="true" />
      </button>
    </div>
  );
}
