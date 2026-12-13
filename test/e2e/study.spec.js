// Drives the built content script on test/mock-ankiweb.html. The mock page
// stubs chrome.runtime with a naive grader, so no API key is needed.
import { expect, test } from "@playwright/test";

const MOCK_URL = new URL("../mock-ankiweb.html", import.meta.url).href;

test.beforeEach(async ({ page }) => {
  // Headless Chromium has no audio: make speech end at once and give the
  // coach a silent recognizer. Utterances are sent through window.__avc.
  await page.addInitScript(() => {
    window.SpeechRecognition = class {
      start() {}
      stop() {}
      abort() {}
    };
    window.webkitSpeechRecognition = window.SpeechRecognition;
    speechSynthesis.speak = (u) => setTimeout(() => u.onend?.(), 0);
  });
  await page.goto(MOCK_URL);
  await page.waitForFunction(() => window.__avc);
});

const panel = (page, sel) => page.locator(`#anki-voice-coach-host ${sel}`);
const say = (page, text) => page.evaluate((t) => window.__avc.onUtterance(t), text);
const ratings = (page) => page.evaluate(() => window.ratings);

async function start(page) {
  await say(page, "start");
  await expect(panel(page, ".q")).toHaveText("Hauptstadt von Frankreich?");
}

test("a spoken correct answer is graded Good and rated after the countdown", async ({ page }) => {
  await start(page);
  await say(page, "Paris");
  await expect(panel(page, ".badge")).toHaveText("Good · Gut");
  await expect(panel(page, ".reason")).toHaveText("Du hast den Kernbegriff genannt.");
  await expect.poll(() => ratings(page), { timeout: 6000 }).toEqual(["Good"]);
  await expect(panel(page, ".q")).toHaveText("Was bedeutet CIA in der IT-Sicherheit?");
});

test("'Keine Ahnung' reveals the answer and suggests Again", async ({ page }) => {
  await start(page);
  await say(page, "keine Ahnung");
  await expect(panel(page, ".badge")).toHaveText("Again · Nochmal");
  await expect(panel(page, ".b")).toHaveText("Paris");
  await say(page, "okay");
  await expect.poll(() => ratings(page)).toEqual(["Again"]);
});

test("a voice rating overrides Claude's suggestion", async ({ page }) => {
  await start(page);
  await say(page, "keine Ahnung");
  await expect(panel(page, ".badge")).toHaveText("Again · Nochmal");
  await say(page, "schwer");
  await expect.poll(() => ratings(page)).toEqual(["Hard"]);
});

test("rating twice in a row only rates the current card", async ({ page }) => {
  await start(page);
  await say(page, "Paris");
  await expect(panel(page, ".badge")).toHaveText("Good · Gut");
  // AnkiWeb shows the next question before the coach has moved on. A second
  // rating in that moment used to reveal and rate the new card unseen.
  await page.evaluate(() => {
    window.mockNextDelay = 0;
    window.__avc.onUtterance("gut");
    window.__avc.onUtterance("gut");
    document.querySelector("#anki-voice-coach-host").shadowRoot.querySelector(".rate-row .easy").click();
  });
  await expect(panel(page, ".q")).toHaveText("Was bedeutet CIA in der IT-Sicherheit?");
  await page.waitForTimeout(1500);
  expect(await ratings(page)).toEqual(["Good"]);
});

test("pausing while Claude grades drops the late result", async ({ page }) => {
  await start(page);
  await page.evaluate(() => { window.mockGradeDelay = 800; });
  await say(page, "Paris");
  await expect.poll(() => page.evaluate(() => window.__avc.session.phase)).toBe("grading");
  await say(page, "Pause");
  await page.waitForTimeout(1500);
  await expect(panel(page, ".result")).toBeHidden();
  expect(await ratings(page)).toEqual([]);
});

test("rating by voice while Claude grades rates once and moves on", async ({ page }) => {
  await start(page);
  await page.evaluate(() => { window.mockGradeDelay = 800; });
  await say(page, "Paris");
  await expect.poll(() => page.evaluate(() => window.__avc.session.phase)).toBe("grading");
  await say(page, "schwer");
  await expect(panel(page, ".q")).toHaveText("Was bedeutet CIA in der IT-Sicherheit?");
  await page.waitForTimeout(1500);
  expect(await ratings(page)).toEqual(["Hard"]);
  await expect(panel(page, ".result")).toBeHidden();
});

test("typed feedback after grading is learned and the card is regraded", async ({ page }) => {
  await start(page);
  const typed = panel(page, "textarea.typed");
  await typed.fill("Frankreich");
  await typed.press("Enter");
  await expect(panel(page, ".badge")).toHaveText("Again · Nochmal");

  await typed.fill("Merk dir: das Land reicht als Antwort");
  await typed.press("Enter");
  await expect(panel(page, ".learned")).toHaveText("Für diese Karte: Regel aus: das Land reicht als Antwort");
  await expect(panel(page, ".badge")).toHaveText("Good · Gut");
  await expect(panel(page, ".rules-note")).toHaveText("1 gemerkte Regel berücksichtigt");
  expect(await page.evaluate(() => window.lastLearn.feedback)).toBe("das Land reicht als Antwort");
});

test("the answer field grows with its text, Shift+Enter adds a line", async ({ page }) => {
  await start(page);
  const typed = panel(page, "textarea.typed");
  await typed.click();
  const oneLine = (await typed.boundingBox()).height;
  await typed.pressSequentially("Zeile eins");
  for (let i = 0; i < 3; i++) {
    await typed.press("Shift+Enter");
    await typed.pressSequentially("noch eine Zeile");
  }
  expect((await typed.boundingBox()).height).toBeGreaterThan(oneLine * 2);
  // AnkiWeb's own shortcuts must not see the typing.
  expect(await ratings(page)).toEqual([]);

  await typed.press("Enter");
  await expect(panel(page, ".a")).toContainText("Zeile eins");
  await expect(typed).toHaveValue("");
});
