// Drives the built content script on test/mock-ankiweb.html. The mock page
// stubs chrome.runtime with a naive grader, so no API key is needed.
import { expect, test } from "@playwright/test";

const MOCK_URL = new URL("../mock-ankiweb.html", import.meta.url).href;

test.beforeEach(async ({ page }) => {
  // Headless Chromium has no audio: make speech end at once and give the
  // coach a silent recognizer. Utterances are sent through window.__avc.
  await page.addInitScript(() => {
    window.SpeechRecognition = class {
      constructor() {
        window.fakeRecognizer = this;
      }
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
const answerField = (page) => page.locator("#anki-voice-coach-host").getByRole("textbox", { name: "Antwort oder Feedback tippen" });
const say = (page, text) => page.evaluate((t) => window.__avc.onUtterance(t), text);

// Plays a final transcript into the recognizer like Chrome does. Chrome's
// result list is array-like (length and indexes) and not iterable.
const speak = (page, text) => page.evaluate((transcript) => {
  const result = Object.assign({ 0: { transcript }, length: 1 }, { isFinal: true });
  window.fakeRecognizer.onresult({ resultIndex: 0, results: { 0: result, length: 1 } });
}, text);
const ratings = (page) => page.evaluate(() => window.ratings);

async function start(page) {
  await say(page, "start");
  await expect(panel(page, ".question")).toHaveText("Hauptstadt von Frankreich?");
}

test("a spoken correct answer is graded Good and rated after the countdown", async ({ page }) => {
  await start(page);
  await say(page, "Paris");
  await expect(panel(page, ".grade-word")).toHaveText("Good");
  await expect(panel(page, ".reason")).toHaveText("Du hast den Kernbegriff genannt.");
  await expect(panel(page, ".phase")).toContainText("Übernimmt in");
  await expect(panel(page, ".rating.suggested")).toHaveText("Good");
  await expect.poll(() => ratings(page), { timeout: 6000 }).toEqual(["Good"]);
  await expect(panel(page, ".question")).toHaveText("Was bedeutet CIA in der IT-Sicherheit?");
});

test("an answer from the speech recognizer is graded after the speech pause", async ({ page }) => {
  await start(page);
  await speak(page, "Paris");
  await expect(panel(page, ".grade-word")).toHaveText("Good");
});

test("'Keine Ahnung' reveals the answer and suggests Again", async ({ page }) => {
  await start(page);
  await say(page, "keine Ahnung");
  await expect(panel(page, ".grade-word")).toHaveText("Again");
  await expect(panel(page, ".solution")).toHaveText("Paris");
  await say(page, "okay");
  await expect.poll(() => ratings(page)).toEqual(["Again"]);
});

test("a voice rating overrides Claude's suggestion", async ({ page }) => {
  await start(page);
  await say(page, "keine Ahnung");
  await expect(panel(page, ".grade-word")).toHaveText("Again");
  await say(page, "schwer");
  await expect.poll(() => ratings(page)).toEqual(["Hard"]);
});

test("rating twice in a row only rates the current card", async ({ page }) => {
  await start(page);
  await say(page, "Paris");
  await expect(panel(page, ".grade-word")).toHaveText("Good");
  // AnkiWeb shows the next question before the coach has moved on. A second
  // rating in that moment used to reveal and rate the new card unseen.
  await page.evaluate(() => {
    window.mockNextDelay = 0;
    window.__avc.onUtterance("gut");
    window.__avc.onUtterance("gut");
    document.querySelector("#anki-voice-coach-host").shadowRoot.querySelector(".rating[data-rating=easy]")?.click();
  });
  await expect(panel(page, ".question")).toHaveText("Was bedeutet CIA in der IT-Sicherheit?");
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
  await expect(panel(page, ".verdict")).toBeHidden();
  expect(await ratings(page)).toEqual([]);
});

test("rating by voice while Claude grades rates once and moves on", async ({ page }) => {
  await start(page);
  await page.evaluate(() => { window.mockGradeDelay = 800; });
  await say(page, "Paris");
  await expect.poll(() => page.evaluate(() => window.__avc.session.phase)).toBe("grading");
  await say(page, "schwer");
  await expect(panel(page, ".question")).toHaveText("Was bedeutet CIA in der IT-Sicherheit?");
  await page.waitForTimeout(1500);
  expect(await ratings(page)).toEqual(["Hard"]);
  await expect(panel(page, ".verdict")).toBeHidden();
});

test("typed feedback after grading is learned and the card is regraded", async ({ page }) => {
  await start(page);
  const typed = answerField(page);
  await typed.fill("Frankreich");
  await typed.press("Enter");
  await expect(panel(page, ".grade-word")).toHaveText("Again");

  await typed.fill("Merk dir: das Land reicht als Antwort");
  await typed.press("Enter");
  await expect(panel(page, ".rule")).toHaveText("Neue Regel für diese KarteRegel aus: das Land reicht als Antwort");
  await expect(panel(page, ".grade-word")).toHaveText("Good");
  await expect(panel(page, ".verdict .footnote")).toHaveText("1 gemerkte Regel berücksichtigt");
  expect(await page.evaluate(() => window.lastLearn.feedback)).toBe("das Land reicht als Antwort");
});

test("the answer field grows with its text, Shift+Enter adds a line", async ({ page }) => {
  await start(page);
  const typed = answerField(page);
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
  await expect(panel(page, ".answer")).toContainText("Zeile eins");
  await expect(typed).toHaveValue("");
});

test("before the first start the header says the coach is ready", async ({ page }) => {
  await expect(panel(page, ".phase strong")).toHaveText("Bereit");
});

test("a card revealed by hand before starting is shown with its solution", async ({ page }) => {
  await page.locator("#show").click();
  await say(page, "start");
  await expect(panel(page, ".question")).toHaveText("Hauptstadt von Frankreich?");
  await expect(panel(page, ".solution")).toHaveText("Paris");
});

test("spoken feedback after grading stays visible as heard text", async ({ page }) => {
  await start(page);
  await speak(page, "Paris");
  await expect(panel(page, ".grade-word")).toHaveText("Good");
  await page.evaluate(() => { window.mockLearnDelay = 800; });
  await speak(page, "Merk dir das Land reicht");
  await expect(panel(page, ".heard")).toContainText("Merk dir das Land reicht");
});

test("the verdict scrolls into view when a long card is graded", async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 600 });
  await page.evaluate(() => {
    // Top-level declarations of the mock page.
    // eslint-disable-next-line no-undef
    cards[0] = { q: "Lange Frage? ".repeat(80), a: "Paris" };
    // eslint-disable-next-line no-undef
    showQuestion();
  });
  await say(page, "start");
  await say(page, "Paris");
  await expect(panel(page, ".grade-word")).toHaveText("Good");
  await expect.poll(() => page.evaluate(() => {
    const root = document.querySelector("#anki-voice-coach-host").shadowRoot;
    const body = root.querySelector(".body").getBoundingClientRect();
    const verdict = root.querySelector(".verdict").getBoundingClientRect();
    return verdict.top >= body.top && verdict.top < body.bottom;
  })).toBe(true);
});
