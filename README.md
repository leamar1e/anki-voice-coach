# Anki Voice Coach

Eine Chrome-Erweiterung, mit der du deine AnkiWeb-Karten per Stimme lernst. Sie liest dir die Frage vor und hört deine Antwort. Claude vergleicht sie mit der Rückseite und bewertet mit Again, Hard, Good oder Easy. Die Erweiterung klickt dann den passenden Knopf in AnkiWeb, also landet die Bewertung ganz normal in deiner Sammlung.

## Warum eine Erweiterung und keine eigene App

AnkiWeb hat keine öffentliche API, und AnkiConnect läuft nur mit der Desktop-App. Die Erweiterung arbeitet deshalb direkt auf der Lernseite `ankiuser.net/study`. Sie liest die Karte aus der Seite, deckt die Antwort auf und klickt den Bewertungsknopf, so wie du es sonst mit der Maus tust.

## Installation

1. Repo klonen oder als ZIP herunterladen.
2. In Chrome `chrome://extensions` öffnen und oben rechts den Entwicklermodus einschalten.
3. „Entpackte Erweiterung laden“ und den Ordner `extension/` auswählen.
4. Auf das Erweiterungs-Symbol klicken. Außerhalb von AnkiWeb öffnen sich die Einstellungen. Dort Verbindung und Key eintragen und speichern.

Das gebaute `extension/background.js` liegt im Repo. `npm` brauchst du nur, wenn du `src/background.js` änderst:

```bash
npm install && npm run build
```

### Verbindung zu Claude

Es gibt zwei Wege:

- Anthropic direkt: ein API-Key von [console.anthropic.com](https://console.anthropic.com) (beginnt mit `sk-ant-api…`). Ein Claude-Pro-Abo enthält keinen API-Zugang.
- Lokaler Proxy: ein Gateway auf deinem Rechner, das die Anthropic-API nachbildet, zum Beispiel LiteLLM. Als Adresse trägst du den Wert von `ANTHROPIC_BASE_URL` ein (zum Beispiel `http://localhost:4000`), als Token den von `ANTHROPIC_AUTH_TOKEN`. Der Token geht als `Authorization: Bearer …` an den Proxy.

„Verbindung testen“ prüft Adresse, Key und Modell, bevor du speicherst.

## Benutzung

1. In AnkiWeb einloggen und einen Stapel zum Lernen öffnen.
2. Auf das Erweiterungs-Symbol klicken oder Alt+Shift+V drücken. Unten rechts erscheint das Panel, Chrome fragt nach dem Mikrofon.
3. Ab dann reicht die Stimme.

### Sprachbefehle

| Du sagst | Was passiert |
|---|---|
| deine Antwort | Nach einer Sprechpause (Standard 2,5 s, einstellbar) deckt die Erweiterung die Lösung auf und Claude bewertet |
| „Start“, „Los“ | Lernsitzung starten oder fortsetzen |
| „Pause“, „Stopp“ | Sitzung anhalten, das Mikro hört weiter auf „Start“ |
| „Vorlesen“, „Wiederholen“ | Frage nochmal vorlesen |
| „Ich weiß nicht“, „Keine Ahnung“, „Aufdecken“ | Lösung zeigen und vorlesen, Bewertung „Nochmal“ |
| „Erklären“, „Warum?“ | Claude erklärt die Lösung ausführlicher |
| „Lösung vorlesen“, „Rückseite“ | Rückseite vorlesen |
| „Okay“, „Ja“, „Weiter“ | Claudes Bewertung übernehmen |
| „Nein“, „Korrektur“ | Automatische Übernahme stoppen |
| „Nochmal“, „Schwer“, „Gut“, „Einfach“ (auch „Bewerte gut“) | Selbst bewerten |
| „Merk dir: …“ | Claude eine Bewertungsregel beibringen, siehe unten |
| „Hilfe“ | Befehle vorlesen |
| „Einstellungen“ | Einstellungen öffnen |

Solange die Erweiterung auf deine Antwort wartet, zählen „ja“ oder „gut“ als Antwort und nicht als Befehl. Claudes Bewertung wird nach ein paar Sekunden (einstellbar) übernommen, wenn du nicht widersprichst.

### Tippen statt sprechen

Unten im Panel kannst du die Antwort auch eintippen. Das Feld wächst mit dem Text. Enter schickt ab, Shift+Enter macht eine neue Zeile. Tastendrücke im Feld erreichen AnkiWeb nicht, du bewertest also nicht aus Versehen mit Leertaste oder 1–4.

### Was nach jeder Karte im Panel steht

- die Bewertung, etwa „Good · Gut“, und ob die Antwort inhaltlich stimmt
- warum Claude so bewertet hat: was richtig war, was gefehlt hat
- was du beim nächsten Mal besser machen kannst
- eine kurze Erklärung zur Lösung
- die Knöpfe Again, Hard, Good und Easy. Claudes Vorschlag ist markiert, ein Klick bewertet.

Sobald du im Panel scrollst, klickst oder tippst, hält der Countdown an. Dann hast du Zeit zum Lesen.

### Claude lernt mit (CLAUDE.md)

Manche Karten musst du nicht wortwörtlich können. Ist dir eine Bewertung zu streng, sag danach zum Beispiel „Merk dir: Die Jahreszahl muss ich nicht wissen.“ Statt „Merk dir“ gehen auch „Feedback“, „Notiz“ oder „Regel“. Getippt brauchst du gar kein Stichwort.

Claude macht daraus eine Regel, schreibt sie in die CLAUDE.md und bewertet die Karte sofort neu. Eine Regel gilt nur für diese Karte, außer du sagst „generell“, „immer“ oder „bei allen Karten“.

Die CLAUDE.md steht in den Einstellungen unter „Gelernte Regeln“. Du kannst sie dort bearbeiten, als Datei exportieren und wieder importieren.

### Wie Claude bewertet

- Again: falsch, Kernaussage fehlt oder „weiß nicht“
- Hard: teilweise richtig, deutliche Lücken oder sehr lange Bedenkzeit
- Good: inhaltlich richtig, höchstens Kleinigkeiten fehlen
- Easy: vollständig, genau und zügig

Fehler der Spracherkennung, etwa falsch erkannte Fachbegriffe, zählen nicht. Es geht um die Bedeutung.

## Einstellungen

- Verbindung: Anthropic direkt oder lokaler Proxy
- Modell: direkt Opus 5.5, Sonnet 5.5 oder Haiku 5.5. Über einen Proxy zusätzlich Opus 4.8, Sonnet 4.6 und Haiku 4.5, weil Gateways oft nicht die neuesten Modelle anbieten.
- Denk-Aufwand: „niedrig“ reicht für Karteikarten und antwortet am schnellsten
- Sprache für Spracherkennung und Vorlesen
- Sprechpause bis zum Abschicken, Auto-Übernahme, Vorlese-Tempo, was vorgelesen wird

## Datenschutz und Kosten

- Key oder Token liegen in `chrome.storage.local` der Erweiterung und gehen nur an die eingestellte Adresse.
- Pro Karte schickt die Erweiterung Vorderseite, Rückseite, deine transkribierte Antwort und die passenden Regeln aus der CLAUDE.md an Claude. Feedback kostet einen zweiten Aufruf. Die Kosten laufen über dein Anthropic-Konto oder deinen Proxy.
- Die Spracherkennung ist die Web Speech API von Chrome. Das Audio verarbeitet Google.

## Grenzen

- Läuft in Chrome und Edge. Firefox und Safari haben keine brauchbare Spracherkennung.
- Claude sieht nur den Text der Karte, keine Bilder und kein Audio.
- Die Sprachbefehle und Texte im Panel sind auf Deutsch, auch wenn du eine andere Sprache einstellst.
- Die Erweiterung findet die AnkiWeb-Knöpfe über ihre Beschriftung (Deutsch oder Englisch), notfalls über Leertaste und 1–4. Baut AnkiWeb die Seite stark um, muss `extension/content.js` angepasst werden.

## Entwicklung

[![CI](https://github.com/leamar1e/anki-voice-coach/actions/workflows/ci.yml/badge.svg)](https://github.com/leamar1e/anki-voice-coach/actions/workflows/ci.yml)

Der Code liegt in `src/`, esbuild bündelt ihn nach `extension/`. Die Bundles sind eingecheckt, damit „Entpackte Erweiterung laden“ direkt aus dem Repo funktioniert. Die CI prüft, dass sie zu `src/` passen.

- `src/content.js`: Einstiegspunkt auf der AnkiWeb-Seite, verdrahtet die Module in `src/content/`
  - `page.js`: liest die Karte und drückt die Knöpfe von AnkiWeb
  - `speech.js`: Mikrofon und Vorlesen
  - `panel.js`: das Panel unten rechts (Shadow DOM)
  - `coach.js`: der Ablauf pro Karte
- `src/background.js`: Aufrufe an Claude über das Anthropic JS SDK, Speichern der CLAUDE.md
- `src/options.js`: Einstellungsseite (`extension/options.html`)
- `src/lib/`: Logik ohne DOM und ohne Chrome-API, deshalb einzeln testbar: Sprachbefehle, Kartentext, CLAUDE.md-Regeln, Prüfung der Bewertung, Standard-Einstellungen und die Zustandsmaschine (`session.js`)

Jede Karte durchläuft die Phasen `asking → grading → confirming → rating`, dazu kommen `learning` (Feedback wird zur Regel) und `idle` (Pause). Die erlaubten Übergänge stehen als Tabelle in `src/lib/session.js`. Eine zweite Bewertung oder eine Antwort von Claude, die erst nach einer Pause ankommt, scheitert an dieser Tabelle und landet nicht auf der nächsten Karte.

- `test/unit/`: Vitest-Tests für `src/lib/`
- `test/e2e/`: Playwright-Tests, die das gebaute Content-Script auf `test/mock-ankiweb.html` steuern (nachgebaute Lernseite mit Fake-Bewerter, kein Account und kein API-Key nötig)

```bash
npm ci
```

```bash
npm run build
```

```bash
npm run lint && npm test
```

```bash
npx playwright install chromium && npm run test:e2e
```

Zum Ausprobieren im Browser `python3 -m http.server 8765` starten und `http://localhost:8765/test/mock-ankiweb.html` öffnen. In der Konsole simuliert `__avc.onUtterance("Paris")` gesprochene Sprache.
