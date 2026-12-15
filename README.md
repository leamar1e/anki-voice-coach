<h1><img src="extension/icons/icon-128.png" alt="" width="40" height="40" align="top"> Anki Voice Coach</h1>

[![CI](https://github.com/leamar1e/anki-voice-coach/actions/workflows/ci.yml/badge.svg)](https://github.com/leamar1e/anki-voice-coach/actions/workflows/ci.yml)

Chrome-Erweiterung zum Lernen von AnkiWeb-Karten per Sprache. Sie liest die Frage vor und hört die gesprochene Antwort. Claude vergleicht die Antwort mit der Rückseite und bewertet sie mit Again, Hard, Good oder Easy. Anschließend klickt die Erweiterung den passenden Knopf in AnkiWeb, damit die Bewertung wie gewohnt in der Sammlung landet.

<table>
  <tr>
    <td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/panel-question-dark.png"><img src="docs/screenshots/panel-question.png" alt="Panel beim Abfragen: die Frage und darunter die gerade erkannte Sprache"></picture></td>
    <td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/panel-verdict-dark.png"><img src="docs/screenshots/panel-verdict.png" alt="Bewertung „Good“ mit Begründung, aufklappbaren Tipps und Erklärung"></picture></td>
    <td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/panel-learned-dark.png"><img src="docs/screenshots/panel-learned.png" alt="Nach dem Feedback „Merk dir: …“ neue Regel in der CLAUDE.md und neue Bewertung „Easy“"></picture></td>
  </tr>
  <tr>
    <td>Die Frage ist vorgelesen, das Mikrofon hört zu.</td>
    <td>Claude bewertet die gesprochene Antwort mit Good und begründet das.</td>
    <td>Nach „Merk dir: Die deutschen Begriffe reichen“ speichert Claude eine Regel und bewertet neu mit Easy.</td>
  </tr>
</table>

Die Bewertungstexte in den Screenshots sind eine echte Antwort von Claude Sonnet 4.6. Die Lernseite ist die Testseite aus `test/mock-ankiweb.html`. Panel und Einstellungen folgen dem hellen oder dunklen Modus des Systems.

## Warum eine Erweiterung und keine eigene App

AnkiWeb hat keine öffentliche API, und AnkiConnect läuft nur mit der Desktop-App. Die Erweiterung arbeitet deshalb direkt auf der Lernseite `ankiuser.net/study`. Sie liest die Karte aus der Seite, deckt die Antwort auf und klickt den Bewertungsknopf, wie man es sonst mit der Maus tut.

## Installation

1. Repo klonen oder als ZIP herunterladen.
2. In Chrome `chrome://extensions` öffnen und oben rechts den Entwicklermodus einschalten.
3. „Entpackte Erweiterung laden“ wählen und den Ordner `extension/` angeben.
4. Auf das Erweiterungs-Symbol klicken. Außerhalb von AnkiWeb öffnen sich die Einstellungen. Dort Verbindung und Key eintragen, Änderungen gelten sofort.

Die gebauten Dateien in `extension/` sind eingecheckt. `npm` ist nur nötig, wenn sich etwas in `src/` ändert:

```bash
npm ci && npm run build
```

### Verbindung zu Claude

Es gibt zwei Verbindungsarten:

- **Anthropic direkt:** API-Key von [console.anthropic.com](https://console.anthropic.com), beginnt mit `sk-ant-api…`. Ein Claude-Pro-Abo enthält keinen API-Zugang.
- **Lokaler Proxy:** ein Gateway, das die Anthropic-API nachbildet, zum Beispiel LiteLLM. Als Adresse dient der Wert von `ANTHROPIC_BASE_URL` (etwa `http://localhost:4000`), als Token der von `ANTHROPIC_AUTH_TOKEN`. Der Token geht als `Authorization: Bearer …` an den Proxy. Die Erweiterung darf nur `localhost` und `127.0.0.1` erreichen, ein Gateway auf einem anderen Rechner funktioniert daher nicht.

„Verbindung testen“ prüft Adresse, Key und Modell.

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/settings-dark.png"><img width="560" src="docs/screenshots/settings.png" alt="Einstellungsseite mit den Gruppen Verbindung, Abfrage, Vorlesen und Gelernte Regeln"></picture></p>

## Benutzung

1. In AnkiWeb einloggen und einen Stapel zum Lernen öffnen.
2. Auf das Erweiterungs-Symbol klicken oder Alt+Shift+V drücken. Unten rechts erscheint das Panel, Chrome fragt nach dem Mikrofon.
3. Ab dann läuft alles über die Stimme.

### Sprachbefehle

| Gesagt | Wirkung |
|---|---|
| die Antwort | Nach einer Sprechpause (Standard 2,5 s) deckt die Erweiterung die Lösung auf, Claude bewertet |
| „Start“, „Los“ | Lernsitzung starten oder fortsetzen |
| „Pause“, „Stopp“ | Sitzung anhalten, das Mikrofon hört weiter auf „Start“ |
| „Vorlesen“, „Wiederholen“ | Frage erneut vorlesen |
| „Ich weiß nicht“, „Keine Ahnung“, „Aufdecken“ | Lösung zeigen und vorlesen, Vorschlag „Nochmal“ |
| „Erklären“, „Warum?“ | ausführlichere Erklärung von Claude |
| „Lösung vorlesen“, „Rückseite“ | Rückseite vorlesen |
| „Okay“, „Ja“, „Weiter“ | Claudes Bewertung übernehmen |
| „Nein“, „Korrektur“ | automatische Übernahme stoppen |
| „Nochmal“, „Schwer“, „Gut“, „Einfach“ (auch „Bewerte gut“) | selbst bewerten |
| „Merk dir: …“ | Bewertungsregel festlegen, siehe [Gelernte Regeln](#gelernte-regeln-claudemd) |
| „Hilfe“ | Befehle vorlesen |
| „Einstellungen“ | Einstellungen öffnen |

Solange die Erweiterung auf eine Antwort wartet, gelten „ja“ oder „gut“ als Antwort und nicht als Befehl. Claudes Bewertung wird nach einem Countdown (Standard 4 s) übernommen, sofern niemand widerspricht.

### Eingabe per Tastatur

Unten im Panel lässt sich die Antwort auch eintippen. Das Feld wächst mit dem Text, Enter schickt ab, Shift+Enter fügt eine neue Zeile ein. Tastendrücke im Feld erreichen AnkiWeb nicht, Leertaste und 1–4 lösen dort also keine Bewertung aus.

### Anzeige nach jeder Karte

- die Bewertung, etwa „Good“, und ob die Antwort inhaltlich stimmt
- die Begründung: was richtig war, was gefehlt hat
- aufklappbar: Hinweise, was beim nächsten Mal besser geht, und eine kurze Erklärung zur Lösung
- die Knöpfe Again, Hard, Good und Easy. Claudes Vorschlag ist umrandet und füllt sich, solange der Countdown läuft. Oben im Panel steht „Übernimmt in 3 s“.

Scrollen, Klicken oder Tippen im Panel hält den Countdown an, damit Zeit zum Lesen bleibt.

### Gelernte Regeln (CLAUDE.md)

Nicht jede Karte muss wortwörtlich beantwortet werden. Ist eine Bewertung zu streng, reicht danach ein Satz wie „Merk dir: Die Jahreszahl ist nicht wichtig.“ Statt „Merk dir“ funktionieren auch „Feedback“, „Notiz“ oder „Regel“. Bei getipptem Feedback ist kein Stichwort nötig.

Claude formuliert daraus eine Regel, speichert sie in der CLAUDE.md und bewertet die Karte sofort neu. Eine Regel gilt nur für die aktuelle Karte, außer das Feedback enthält „generell“, „immer“ oder „bei allen Karten“.

Die CLAUDE.md steht in den Einstellungen unter „Gelernte Regeln“ und lässt sich dort bearbeiten, exportieren und importieren.

### Bewertungsmaßstab

- **Again:** falsch, Kernaussage fehlt oder „weiß nicht“
- **Hard:** teilweise richtig, deutliche Lücken oder sehr lange Bedenkzeit
- **Good:** inhaltlich richtig, höchstens Kleinigkeiten fehlen
- **Easy:** vollständig, genau und zügig

Fehler der Spracherkennung, etwa falsch erkannte Fachbegriffe, zählen nicht. Bewertet wird die Bedeutung.

## Einstellungen

- **Verbindung:** Anthropic direkt oder lokaler Proxy
- **Modell direkt:** Opus 5.5, Sonnet 5.5, Haiku 5.5
- **Modell über Proxy:** zusätzlich Opus 4.8, Sonnet 4.6 und Haiku 4.5, da Gateways oft nicht die neuesten Modelle anbieten
- **Denk-Aufwand:** niedrig, mittel oder hoch. „Niedrig“ reicht für Karteikarten und antwortet am schnellsten.
- **Sprache** für Spracherkennung und Vorlesen: Deutsch, Englisch (US/UK), Spanisch, Französisch, Italienisch
- **Zeiten:** Sprechpause bis zum Abschicken, Countdown bis zur Übernahme (0 schaltet die automatische Übernahme ab), Vorlesetempo
- **Vorlesen:** Frage, Claudes Feedback, Lösung bei falscher Antwort

## Datenschutz und Kosten

- Key oder Token liegen in `chrome.storage.local` der Erweiterung und gehen nur an die eingestellte Adresse.
- Pro Karte gehen Vorderseite, Rückseite, die transkribierte Antwort und die passenden Regeln aus der CLAUDE.md an Claude. Feedback kostet einen zweiten Aufruf. Abgerechnet wird über das Anthropic-Konto oder den Proxy.
- Die Spracherkennung nutzt die Web Speech API von Chrome. Das Audio verarbeitet Google.

## Grenzen

- Läuft in Chrome und Edge. Firefox und Safari haben keine brauchbare Spracherkennung.
- Claude sieht nur den Text der Karte, keine Bilder und kein Audio.
- Sprachbefehle und Texte im Panel sind auf Deutsch, auch bei anderer eingestellter Sprache.
- Die AnkiWeb-Knöpfe werden über ihre Beschriftung (Deutsch oder Englisch) gefunden, notfalls über Leertaste und 1–4. Baut AnkiWeb die Lernseite stark um, muss `src/content/page.ts` angepasst werden.

## Entwicklung

### Aufbau

Der Code ist TypeScript und liegt in `src/`, esbuild bündelt ihn nach `extension/`. Die Bundles sind eingecheckt, damit „Entpackte Erweiterung laden“ direkt aus dem Repo funktioniert. Die CI prüft, ob sie zu `src/` passen.

Panel und Einstellungsseite sind mit [Preact](https://preactjs.com) und [Preact Signals](https://preactjs.com/guide/v10/signals/) gebaut. Preact hat die API von React, ist aber rund 4 KB groß, und das zählt hier: Das Panel wird in jede AnkiWeb-Seite geladen. Der Ablauf schreibt seinen Zustand in Signals, die Komponenten zeichnen nur neu, was sich geändert hat. Icons kommen aus [Lucide](https://lucide.dev), Farben und Abstände aus `src/ui/tokens.css`.

| Pfad | Inhalt |
|---|---|
| `src/content.tsx` | Einstiegspunkt auf der AnkiWeb-Seite, verbindet die Module in `src/content/` |
| `src/content/page.ts` | liest die Karte, drückt die Knöpfe von AnkiWeb |
| `src/content/speech.ts` | Mikrofon und Vorlesen |
| `src/content/coach.ts` | Ablauf pro Karte |
| `src/content/state.ts` | was das Panel anzeigt, als Signals |
| `src/content/panel/` | Panel unten rechts im Shadow DOM: Kopfzeile, Karte, Bewertung, Bewertungsleiste, Eingabefeld |
| `src/options/` | Einstellungsseite (`extension/options.html`) mit gruppierten Zeilen, Schaltern und Reglern |
| `src/background.ts` | Aufrufe an Claude über das Anthropic JS SDK, Speichern der CLAUDE.md |
| `src/messages.ts` | Typen aller Nachrichten zwischen Content-Script, Einstellungen und Background |
| `src/storage.ts` | Einstellungen und CLAUDE.md in `chrome.storage.local` |
| `src/lib/` | Logik ohne DOM und ohne Chrome-API: Sprachbefehle, Kartentext, CLAUDE.md-Regeln, Prüfung der Bewertung, Standardeinstellungen, Zustandsmaschine |

### Ablauf einer Karte

Jede Karte durchläuft die Phasen `asking → grading → confirming → rating`. Dazu kommen `learning`, während Feedback zur Regel wird, und `idle` für die Pause. Die erlaubten Übergänge stehen als Tabelle in `src/lib/session.ts`. Eine zweite Bewertung derselben Karte oder ein Ergebnis von Claude, das erst nach einer Pause eintrifft, verwirft die Erweiterung, statt es auf die nächste Karte anzuwenden.

### Tests und Befehle

- `test/unit/`: Vitest-Tests für `src/lib/`
- `test/e2e/`: Playwright-Tests, die das gebaute Content-Script auf `test/mock-ankiweb.html` steuern. Die Seite bildet die Lernseite nach und bewertet mit einem einfachen Fake, ein Account oder API-Key ist nicht nötig. Dazu kommen Tests der Einstellungsseite mit einem Speicher im Arbeitsspeicher.

```bash
npm ci
```

```bash
npm run build
```

```bash
npm run typecheck && npm run lint && npm test
```

```bash
npx playwright install chromium && npm run test:e2e
```

Die Screenshots oben entstehen mit `npm run build && npm run screenshots` auf der Testseite. Die Antwort von Claude kommt dabei aus `docs/screenshots/demo-result.json`, damit die Bilder gleich bleiben.

Zum Ausprobieren im Browser `python3 -m http.server 8765` starten und `http://localhost:8765/test/mock-ankiweb.html` öffnen. In der Konsole simuliert `__avc.onUtterance("Paris")` eine gesprochene Antwort.
