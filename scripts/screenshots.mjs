// Renders the panel screenshots for the README from the mock study page.
// The grade and learn answers are a real Claude response saved in
// docs/screenshots/demo-result.json, so the images are reproducible.
//   npm run build && node scripts/screenshots.mjs
import { chromium } from "@playwright/test";
import fs from "node:fs";

const OUT = new URL("../docs/screenshots/", import.meta.url);
const demo = JSON.parse(fs.readFileSync(new URL("demo-result.json", OUT), "utf8"));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 1500 }, deviceScaleFactor: 2, colorScheme: "light" });

await page.addInitScript((demo) => {
  window.SpeechRecognition = class { start() {} stop() {} abort() {} };
  window.webkitSpeechRecognition = window.SpeechRecognition;
  speechSynthesis.speak = (u) => setTimeout(() => u.onend?.(), 0);
  // The mock page assigns window.chrome; answer grade/learn with the saved response.
  let stub;
  Object.defineProperty(window, "chrome", {
    configurable: true,
    get: () => stub,
    set(v) {
      const mockSend = v.runtime.sendMessage;
      v.runtime.sendMessage = async (msg) => {
        if (msg.type === "getSettings") return { ...(await mockSend(msg)), autoConfirmSeconds: 0 };
        if (msg.type === "grade") return demo.grade;
        if (msg.type === "learn") return demo.learn;
        return mockSend(msg);
      };
      stub = v;
    },
  });
}, demo);

await page.goto(new URL("../test/mock-ankiweb.html", import.meta.url).href);
await page.waitForFunction(() => window.__avc);
await page.evaluate(({ front, back }) => {
  // Top-level const of the mock page.
  // eslint-disable-next-line no-undef
  cards[0] = { q: front, a: back };
  // eslint-disable-next-line no-undef
  showQuestion();
}, demo.card);

// Freeze the pulsing mic dot so every image shows it fully on.
await page.evaluate(() => {
  const style = document.createElement("style");
  style.textContent = ".dot.on { animation: none !important; }";
  document.querySelector("#anki-voice-coach-host").shadowRoot.append(style);
});

const panel = page.locator("#anki-voice-coach-host .panel");
const shot = (name) => panel.screenshot({ path: new URL(name, OUT).pathname });

await page.evaluate(() => window.__avc.onUtterance("start"));
await page.locator("#anki-voice-coach-host .q").getByText(demo.card.front).waitFor();
await page.evaluate(() => {
  const heard = document.querySelector("#anki-voice-coach-host").shadowRoot.querySelector(".heard");
  heard.textContent = "Vertraulichkeit, Integrität und …";
});
await shot("panel-question.png");

// Spoken answer: the coach waits for the speech pause, then grades.
await page.evaluate((t) => window.__avc.onUtterance(t), demo.card.answer);
await page.locator("#anki-voice-coach-host .badge").getByText("Good").waitFor({ timeout: 10000 });
await page.waitForTimeout(600); // smooth scroll inside the panel
await shot("panel-verdict.png");

await page.evaluate(() => window.__avc.onUtterance("Merk dir: Die deutschen Begriffe reichen, die englischen muss ich nicht kennen"));
await page.locator("#anki-voice-coach-host .badge").getByText("Easy").waitFor();
await page.waitForTimeout(600);
await shot("panel-learned.png");

await browser.close();
console.log("wrote", ["panel-question.png", "panel-verdict.png", "panel-learned.png"].join(", "));
