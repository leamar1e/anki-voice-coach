// Renders the README screenshots in light and dark mode:
//   panel-{question,verdict,learned}[-dark].png  from the mock study page
//   settings[-dark].png                           from the settings page
// The grade and learn answers are a real Claude response saved in
// docs/screenshots/demo-result.json, so the images are reproducible.
//   npm run build && npm run screenshots
import { chromium } from "@playwright/test";
import fs from "node:fs";

const OUT = new URL("../docs/screenshots/", import.meta.url);
const MOCK_PAGE = new URL("../test/mock-ankiweb.html", import.meta.url).href;
const OPTIONS_PAGE = new URL("../extension/options.html", import.meta.url).href;
const demo = JSON.parse(fs.readFileSync(new URL("demo-result.json", OUT), "utf8"));

const fileName = (name, scheme) => new URL(`${name}${scheme === "dark" ? "-dark" : ""}.png`, OUT).pathname;

// Browser stubs, run before the page's own scripts --------------------------

// No audio in headless Chromium. The fake recognizer is kept on window so the
// script can play an interim transcript into it.
function stubSpeech() {
  window.SpeechRecognition = class {
    constructor() { window.fakeRecognizer = this; }
    start() {}
    stop() {}
    abort() {}
  };
  window.webkitSpeechRecognition = window.SpeechRecognition;
  speechSynthesis.speak = (u) => setTimeout(() => u.onend?.(), 0);
}

// The mock page assigns window.chrome; answer grade/learn with the saved response.
function replayDemo(demo) {
  let stub;
  Object.defineProperty(window, "chrome", {
    configurable: true,
    get: () => stub,
    set(value) {
      const mockSend = value.runtime.sendMessage;
      value.runtime.sendMessage = async (msg) => {
        if (msg.type === "getSettings") return { ...(await mockSend(msg)), autoConfirmSeconds: 0 };
        if (msg.type === "grade") return demo.grade;
        if (msg.type === "learn") return demo.learn;
        return mockSend(msg);
      };
      stub = value;
    },
  });
}

// The settings page with a made-up key and the demo rules.
function stubExtensionStorage({ rule, front }) {
  const stored = {
    apiKey: `sk-ant-api03-${"x".repeat(95)}`,
    model: "claude-sonnet-5-5",
    claudeMd: `# CLAUDE.md\n\n## Allgemeine Regeln\n- Rechtschreibung zählt nicht, nur der Inhalt.\n\n## Karten-Regeln\n\n### ${front}\n- ${rule}\n`,
  };
  window.chrome = {
    storage: {
      local: {
        get: async (defaults) => ({ ...defaults, ...stored }),
        set: async (changes) => Object.assign(stored, changes),
      },
      onChanged: { addListener() {} },
    },
    runtime: { sendMessage: async () => ({ ok: true }) },
  };
}

// Screenshots ----------------------------------------------------------------

async function panelShots(browser, scheme) {
  // Reduced motion keeps the microphone bars still for the picture.
  const page = await browser.newPage({ viewport: { width: 900, height: 1500 }, deviceScaleFactor: 2, colorScheme: scheme, reducedMotion: "reduce" });
  await page.addInitScript(stubSpeech);
  await page.addInitScript(replayDemo, demo);
  await page.goto(MOCK_PAGE);
  await page.waitForFunction(() => window.__avc);
  await page.evaluate(({ front, back }) => {
    // Top-level declarations of the mock page.
    // eslint-disable-next-line no-undef
    cards[0] = { q: front, a: back };
    // eslint-disable-next-line no-undef
    showQuestion();
  }, demo.card);

  const host = page.locator("#anki-voice-coach-host");
  const shot = (name) => host.locator(".panel").screenshot({ path: fileName(name, scheme) });

  await page.evaluate(() => window.__avc.onUtterance("start"));
  await host.locator(".question").getByText(demo.card.front).waitFor();
  await page.evaluate(() => {
    const interim = Object.assign([{ transcript: "Vertraulichkeit, Integrität und" }], { isFinal: false });
    window.fakeRecognizer.onresult({ resultIndex: 0, results: [interim] });
  });
  await shot("panel-question");

  // Spoken answer: the coach waits for the speech pause, then grades.
  await page.evaluate((answer) => window.__avc.onUtterance(answer), demo.card.answer);
  await host.locator(".grade-word").getByText("Good").waitFor({ timeout: 10000 });
  await shot("panel-verdict");

  await page.evaluate(() => window.__avc.onUtterance("Merk dir: Die deutschen Begriffe reichen, die englischen muss ich nicht kennen"));
  await host.locator(".grade-word").getByText("Easy").waitFor();
  await shot("panel-learned");
  await page.close();
}

async function settingsShot(browser, scheme) {
  const page = await browser.newPage({ viewport: { width: 760, height: 1200 }, deviceScaleFactor: 2, colorScheme: scheme, reducedMotion: "reduce" });
  await page.addInitScript(stubExtensionStorage, { rule: demo.learn.learned.rule, front: demo.card.front });
  await page.goto(OPTIONS_PAGE);
  await page.getByText("Gelernte Regeln").waitFor();
  await page.screenshot({ path: fileName("settings", scheme), fullPage: true });
  await page.close();
}

const browser = await chromium.launch();
for (const scheme of ["light", "dark"]) {
  await panelShots(browser, scheme);
  await settingsShot(browser, scheme);
}
await browser.close();
console.log(`wrote ${fs.readdirSync(OUT).filter((f) => f.endsWith(".png")).join(", ")}`);
