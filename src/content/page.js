// Reading and driving AnkiWeb's study page. AnkiWeb has no API, so the coach
// finds the buttons by their labels and falls back to AnkiWeb's shortcuts.
import { buttonMatches, subtractLines, tidyLines } from "../lib/cardText.js";
import { RATINGS } from "../lib/grading.js";

const RATING_KEY = { again: "1", hard: "2", good: "3", easy: "4" };

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function waitFor(fn, timeout = 4000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    const v = fn();
    if (v) return v;
    await sleep(80);
  }
  return null;
}

function isVisible(el) {
  if (!el || !el.isConnected) return false;
  const r = el.getBoundingClientRect();
  if (r.width === 0 && r.height === 0) return false;
  const st = getComputedStyle(el);
  return st.visibility !== "hidden" && st.display !== "none" && st.opacity !== "0";
}

// The coach's own panel lives in a shadow root, so querySelectorAll never
// returns its buttons.
export function findButton(kind) {
  return [...document.querySelectorAll("button, [role=button], input[type=button], input[type=submit]")]
    .find((b) => isVisible(b) && !b.disabled
      && buttonMatches(kind, b.innerText || b.value || b.getAttribute("aria-label") || "")) || null;
}

// "question", "answer" (ease buttons visible) or "none" (deck list, loading).
export function pageState() {
  if (RATINGS.some((r) => findButton(r))) return "answer";
  if (findButton("show")) return "question";
  return "none";
}

function cleanText(el) {
  const clone = el.cloneNode(true);
  clone.querySelectorAll("button, script, style, nav, header, footer, [role=button], #anki-voice-coach-host").forEach((n) => n.remove());
  // innerText only honours <br> and block layout when the node is rendered,
  // so measure it off-screen.
  const holder = document.createElement("div");
  holder.style.cssText = "position:absolute;left:-99999px;top:0;width:800px";
  holder.appendChild(clone);
  document.body.appendChild(holder);
  const raw = holder.innerText || clone.textContent || "";
  holder.remove();
  return tidyLines(raw);
}

function cardRoot() {
  for (const sel of ["#qa", ".qa", "#quiz", ".card", "main", "#main", "body"]) {
    const el = document.querySelector(sel);
    if (el && isVisible(el) && cleanText(el).length > 0) return el;
  }
  return document.body;
}

function rangeText(range) {
  const div = document.createElement("div");
  div.style.whiteSpace = "pre-wrap";
  div.appendChild(range.cloneContents());
  return cleanText(div);
}

// { front, back } when the template has <hr id=answer>, otherwise { full }.
export function readCard() {
  const root = cardRoot();
  const hr = root.querySelector("hr#answer, #answer");
  if (hr?.tagName !== "HR") return { full: cleanText(root) };
  const before = document.createRange();
  before.setStart(root, 0);
  before.setEndBefore(hr);
  const after = document.createRange();
  after.setStartAfter(hr);
  after.setEnd(root, root.childNodes.length);
  return { front: rangeText(before), back: rangeText(after) };
}

function pressKey(key) {
  const opts = { key, code: key === " " ? "Space" : `Digit${key}`, bubbles: true, cancelable: true };
  document.activeElement?.blur?.();
  document.dispatchEvent(new KeyboardEvent("keydown", opts));
  document.dispatchEvent(new KeyboardEvent("keyup", opts));
}

// Clicks "Show Answer" and returns the back side.
export async function revealAnswer(front) {
  const btn = findButton("show");
  if (btn) btn.click(); else pressKey(" ");
  const ok = await waitFor(() => pageState() === "answer", 4000);
  if (!ok) throw new Error("Antwort konnte nicht aufgedeckt werden.");
  await sleep(150);
  const card = readCard();
  if (card.back !== undefined) return card.back;
  // No <hr id=answer> (custom template): strip the question lines.
  return subtractLines(card.full || "", front || "") || (card.full || "");
}

export function pressRating(rating) {
  const btn = findButton(rating);
  if (btn) btn.click(); else pressKey(RATING_KEY[rating]);
}
