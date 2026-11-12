# Anki Voice Coach

Lerne deine **AnkiWeb**-Karteikarten komplett per Stimme. Die Erweiterung liest dir die Frage vor und hört deine Antwort. **Claude** vergleicht sie mit der Rückseite und bewertet automatisch mit **Again / Hard / Good / Easy**. Die Bewertung wird direkt in AnkiWeb eingetragen und landet so wie gewohnt in deiner Sammlung.

## Warum eine Chrome-Erweiterung?

AnkiWeb hat keine öffentliche API, und AnkiConnect funktioniert nur mit der Desktop-App. Die Erweiterung klinkt sich deshalb direkt in die AnkiWeb-Lernseite (`ankiuser.net/study`) ein. Sie liest die Karte aus dem Bildschirm, deckt die Antwort auf und klickt den passenden Bewertungsknopf, genau wie du es sonst tun würdest. Dein Lernfortschritt bleibt also in Anki.

## Installation

1. Repo klonen (oder als ZIP herunterladen und entpacken).
2. Chrome öffnen → `chrome://extensions` → oben rechts **Entwicklermodus** einschalten.
3. **Entpackte Erweiterung laden** → den Ordner `extension/` auswählen.
4. Auf das Erweiterungs-Symbol klicken → Einstellungen öffnen → **Claude-API-Key** eintragen (von [console.anthropic.com](https://console.anthropic.com) → API Keys) → Speichern.

Das gebaute `extension/background.js` ist im Repo enthalten. `npm` brauchst du nur, wenn du `src/background.js` änderst:

```bash
npm install && npm run build
```

### Lokaler Proxy (z. B. Hai Proxy)

Statt eines eigenen Anthropic-API-Keys kannst du einen lokalen Gateway nutzen, wie ihn auch Claude Code verwendet:

1. In den Einstellungen bei **Verbindung** die Option „Lokaler Proxy“ wählen.
2. Als **Proxy-Adresse** `http://localhost:6655/anthropic` eintragen (entspricht `ANTHROPIC_BASE_URL` in Claude Code).
3. Als **Proxy-Token** denselben Wert wie `ANTHROPIC_AUTH_TOKEN` eintragen. Er wird als `Authorization: Bearer …` gesendet.
4. Ein Modell wählen (Sonnet 4.6 ist empfohlen), auf **Verbindung testen** klicken und speichern.

## Benutzung

1. In AnkiWeb einloggen und einen Stapel zum Lernen öffnen (`ankiuser.net/study`).
2. Unten rechts erscheint das **Voice-Coach-Panel**. Klicke einmal auf **Start**, damit Chrome nach dem Mikrofon fragt, und erlaube den Zugriff.
3. Ab dann geht alles per Stimme.

### Sprachbefehle

| Du sagst | Was passiert |
|---|---|
| *deine Antwort* | Wird nach ca. 1,5 s Pause abgeschickt, Antwort aufgedeckt, Claude bewertet |
| „Start“ / „Los“ | Lernsitzung starten / fortsetzen |
| „Pause“ / „Stopp“ | Sitzung anhalten (das Mikro hört weiter auf „Start“) |
| „Vorlesen“ / „Wiederholen“ | Frage nochmal vorlesen |
| „Ich weiß nicht“ / „Keine Ahnung“ / „Aufdecken“ | Lösung zeigen und vorlesen, Bewertung „Nochmal“ |
| „Erklären“ / „Warum?“ | Claude erklärt die Lösung ausführlicher |
| „Lösung vorlesen“ / „Rückseite“ | Rückseite vorlesen |
| „Okay“ / „Ja“ / „Weiter“ | Claudes Bewertung sofort übernehmen |
| „Nein“ / „Korrektur“ | Automatische Übernahme stoppen |
| „Nochmal“ / „Schwer“ / „Gut“ / „Einfach“ (auch „Bewerte gut“) | Bewertung selbst festlegen (überschreibt Claude) |
| „Hilfe“ | Befehle vorlesen |
| „Einstellungen“ | Einstellungen öffnen |

Während du antwortest, zählen Wörter wie „ja“ oder „gut“ als **Antwort**, nicht als Befehl. Nach Claudes Bewertung wird sie nach einigen Sekunden (einstellbar) automatisch übernommen, sofern du nicht widersprichst.

### Tippen statt sprechen

Unten im Panel kannst du deine Antwort auch eintippen. Das Feld wächst mit deinem Text mit. **Enter** schickt ab, **Shift+Enter** macht eine neue Zeile. Tastendrücke im Feld gehen nicht an AnkiWeb weiter.

### Schriftliche Bewertung

Nach jeder Karte zeigt das Panel:
- die Bewertung (z. B. **Good · Gut**) und ob die Antwort inhaltlich richtig war
- **Warum diese Bewertung**: was richtig war und was gefehlt hat
- **Das kannst du verbessern**: konkrete Tipps zum Merken
- **Erklärung**: Hintergrund zur Lösung
- vier Knöpfe **Again / Hard / Good / Easy**. Claudes Vorschlag ist hervorgehoben, ein Klick legt die Bewertung fest.

Sobald du im Panel scrollst, hineinklickst oder tippst, wird der Countdown für die automatische Übernahme angehalten. So hast du Zeit, die Bewertung in Ruhe zu lesen.

### Claude lernt mit (CLAUDE.md)

Manche Karten musst du nicht wortwörtlich können. Wenn dir eine Bewertung zu streng ist, sag nach der Bewertung zum Beispiel

> „Merk dir: Die Jahreszahl muss ich nicht wissen.“

Du kannst den Hinweis auch einfach ins Textfeld tippen. Statt „Merk dir“ gehen auch „Feedback:“, „Notiz:“ oder „Regel:“. Claude formuliert daraus eine eindeutige Regel, speichert sie in der **CLAUDE.md** und bewertet die Karte sofort neu.
- Regeln gelten normalerweise nur für **diese Karte**.
- Sagst du „generell“, „immer“ oder „bei allen Karten“, wird daraus eine **allgemeine Regel**.

Die CLAUDE.md findest du in den Einstellungen unter „Gelernte Regeln“. Dort kannst du sie bearbeiten, als Datei exportieren (zum Sichern oder auf einen anderen Rechner mitnehmen) und wieder importieren.

### So bewertet Claude

- **Again**: falsch, Kernaussage fehlt oder „weiß nicht“
- **Hard**: teilweise richtig, wesentliche Lücken oder sehr lange Bedenkzeit
- **Good**: inhaltlich richtig, Kleinigkeiten fehlen höchstens
- **Easy**: vollständig, präzise und zügig

Erkennungsfehler der Spracherkennung (gleich klingende Wörter, Fachbegriffe) werden toleriert, es zählt die Bedeutung.

## Einstellungen

- **Modell**: Claude Opus 5.5 (Standard, beste Bewertung), Sonnet 5.5 oder Haiku 5.5 (schneller und günstiger)
- **Denk-Aufwand**: niedrig ist für Karteikarten meist ausreichend und am schnellsten
- **Sprache**: für Spracherkennung und Vorlesen (Deutsch, Englisch, Spanisch, …)
- Auto-Übernahme in Sekunden, Vorlese-Tempo, Frage, Feedback und Lösung vorlesen an/aus

## Datenschutz und Kosten

- Der API-Key liegt nur lokal in `chrome.storage` der Erweiterung und wird nur an `api.anthropic.com` geschickt.
- Pro Karte geht eine Anfrage mit Vorderseite, Rückseite und deiner transkribierten Antwort an Claude. Die Kosten laufen über dein Anthropic-Konto.
- Die Spracherkennung nutzt die Web Speech API von Chrome. Dabei wird das Audio von Google verarbeitet.

## Grenzen

- Funktioniert in **Chrome** (und Edge). Firefox und Safari haben keine ausreichende Spracherkennung.
- Bilder und Audio auf Karten sieht bzw. hört Claude nicht, nur der Text wird bewertet.
- Die Erkennung der AnkiWeb-Knöpfe geht über deren Beschriftung (Deutsch oder Englisch), mit den Tasten Leertaste und 1–4 als Rückfall. Ändert AnkiWeb sein Layout stark, muss eventuell `extension/content.js` angepasst werden.

## Entwicklung

- `extension/content.js`: Panel, Spracherkennung, Sprachbefehle, Steuerung der AnkiWeb-Seite
- `src/background.js`: Claude-Aufruf (Anthropic TypeScript/JS SDK, strukturierte JSON-Ausgabe), wird nach `extension/background.js` gebündelt
- `test/mock-ankiweb.html`: nachgebaute Lernseite mit Fake-Bewerter zum Testen ohne Account:

```bash
python3 -m http.server 8765
```

Dann `http://localhost:8765/test/mock-ankiweb.html` öffnen. In der Konsole kann man mit `__avc.onUtterance("Paris")` Sprache simulieren.
