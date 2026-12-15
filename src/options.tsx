// Settings page. Bundled with esbuild into extension/options.js and
// extension/options.css (npm run build).
import { render } from "preact";
import "./options/options.css";
import { ConnectionSection } from "./options/ConnectionSection";
import { RulesSection } from "./options/RulesSection";
import { ReadAloudSection, StudySection } from "./options/StudySections";
import { justSaved, load, settings } from "./options/store";

function OptionsPage() {
  const current = settings.value;
  return (
    <>
      <header class="toolbar">
        <img src="icons/icon-128.png" alt="" width={32} height={32} />
        <h1>Anki Voice Coach</h1>
        <span class="saved" role="status" data-visible={justSaved.value}>
          Gespeichert
        </span>
      </header>
      {current && (
        <main>
          <ConnectionSection settings={current} />
          <StudySection settings={current} />
          <ReadAloudSection settings={current} />
          <RulesSection />
        </main>
      )}
    </>
  );
}

load();
render(<OptionsPage />, document.getElementById("app")!);
