// The settings page with chrome.storage replaced by an in-memory object.
import { expect, test } from "@playwright/test";

const OPTIONS_URL = new URL("../../extension/options.html", import.meta.url).href;

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.stored = { claudeMd: "## Allgemeine Regeln\n- Tippfehler ignorieren\n\n## Karten-Regeln\n" };
    window.chrome = {
      storage: {
        local: {
          get: async (defaults) => ({ ...defaults, ...window.stored }),
          set: async (changes) => Object.assign(window.stored, changes),
        },
        onChanged: { addListener: (listener) => (window.storageListener = listener) },
      },
      runtime: { sendMessage: async () => ({ ok: false, error: "Anthropic hat den Key/Token abgelehnt (401)." }) },
    };
  });
  await page.goto(OPTIONS_URL);
});

const stored = (page) => page.evaluate(() => window.stored);

test("changes are saved at once", async ({ page }) => {
  await page.getByRole("switch", { name: "Lösung vorlesen, wenn die Antwort falsch war" }).check();
  await page.getByRole("button", { name: "Vorlese-Tempo erhöhen" }).click();
  await expect(page.locator(".saved")).toHaveAttribute("data-visible", "true");
  expect(await stored(page)).toMatchObject({ readAnswer: true, speechRate: 1.2 });
});

test("the proxy connection asks for an address and keeps a model it offers", async ({ page }) => {
  await page.getByRole("radio", { name: "Lokaler Proxy" }).check({ force: true });
  await page.getByLabel("Proxy-Adresse").fill("http://localhost:4000/");
  await page.getByLabel("Proxy-Adresse").blur();
  expect(await stored(page)).toMatchObject({ connection: "proxy", baseUrl: "http://localhost:4000/", model: "claude-opus-5-5" });
  await expect(page.getByLabel("Proxy-Token")).toBeVisible();
});

test("a failed connection test shows the error", async ({ page }) => {
  await page.getByRole("button", { name: "Verbindung testen" }).click();
  await expect(page.getByText("Anthropic hat den Key/Token abgelehnt (401).")).toBeVisible();
});

test("learned rules are listed and can be edited as text", async ({ page }) => {
  await expect(page.getByText("Tippfehler ignorieren")).toBeVisible();
  await page.getByRole("button", { name: "Als Text bearbeiten" }).click();
  const editor = page.getByLabel("CLAUDE.md bearbeiten");
  await editor.fill("## Allgemeine Regeln\n- Jahreszahlen sind egal\n");
  await editor.blur();
  await page.getByRole("button", { name: "Als Liste anzeigen" }).click();
  await expect(page.getByText("Jahreszahlen sind egal")).toBeVisible();
  expect((await stored(page)).claudeMd).toContain("Jahreszahlen sind egal");
});

test("a rule learned elsewhere does not overwrite text being edited", async ({ page }) => {
  await page.getByRole("button", { name: "Als Text bearbeiten" }).click();
  const editor = page.getByLabel("CLAUDE.md bearbeiten");
  await editor.fill("## Allgemeine Regeln\n- Meine ungespeicherte Regel\n");
  await page.evaluate(() => window.storageListener({ claudeMd: { newValue: "## Allgemeine Regeln\n- Von Claude gelernt\n" } }));
  await expect(editor).toHaveValue(/Meine ungespeicherte Regel/);
});
