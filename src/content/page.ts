// Reading and driving AnkiWeb's study page. AnkiWeb has no API, so the coach
// finds the buttons by their labels and falls back to AnkiWeb's shortcuts.
import { type ButtonKind, buttonMatches, subtractLines, tidyLines } from "../lib/cardText";
import { RATINGS, type Rating } from "../lib/grading";

export type PageState = "question" | "answer" | "none";

// { front, back } when the template has <hr id=answer>, otherwise { full }.
export type Card = { front: string; back: string; full?: undefined } | { full: string; front?: undefined; back?: undefined };

const RATING_KEY: Record<Rating, string> = { again: "1", hard: "2", good: "3", easy: "4" };

export const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

// Polls until check() returns something truthy, or gives up with null.
export async function waitFor<T>(check: () => T | null | undefined | false, timeout = 4000): Promise<T | null> {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    const value = check();
    if (value) return value;
    await sleep(80);
  }
  return null;
}

function isVisible(el: Element | null): el is HTMLElement {
  if (!el?.isConnected) return false;
  const box = el.getBoundingClientRect();
  if (box.width === 0 && box.height === 0) return false;
  const style = getComputedStyle(el);
  return style.visibility !== "hidden" && style.display !== "none" && style.opacity !== "0";
}

const buttonLabel = (el: HTMLElement) =>
  el.innerText || (el as HTMLInputElement).value || el.getAttribute("aria-label") || "";

// The coach's own panel lives in a shadow root, so querySelectorAll never
// returns its buttons.
export function findButton(kind: ButtonKind): HTMLElement | null {
  const candidates = document.querySelectorAll<HTMLElement>("button, [role=button], input[type=button], input[type=submit]");
  return [...candidates].find((el) =>
    isVisible(el) && !(el as HTMLButtonElement).disabled && buttonMatches(kind, buttonLabel(el))) ?? null;
}

// "answer" when the ease buttons are visible, "none" on the deck list or while loading.
export function pageState(): PageState {
  if (RATINGS.some((rating) => findButton(rating))) return "answer";
  if (findButton("show")) return "question";
  return "none";
}

function cleanText(el: Node): string {
  const clone = el.cloneNode(true) as HTMLElement;
  clone.querySelectorAll("button, script, style, nav, header, footer, [role=button], #anki-voice-coach-host")
    .forEach((node) => node.remove());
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

function cardRoot(): HTMLElement {
  for (const selector of ["#qa", ".qa", "#quiz", ".card", "main", "#main", "body"]) {
    const el = document.querySelector(selector);
    if (isVisible(el) && cleanText(el).length > 0) return el;
  }
  return document.body;
}

function rangeText(range: Range): string {
  const div = document.createElement("div");
  div.style.whiteSpace = "pre-wrap";
  div.appendChild(range.cloneContents());
  return cleanText(div);
}

export function readCard(): Card {
  const root = cardRoot();
  const divider = root.querySelector("hr#answer, #answer");
  if (divider?.tagName !== "HR") return { full: cleanText(root) };
  const before = document.createRange();
  before.setStart(root, 0);
  before.setEndBefore(divider);
  const after = document.createRange();
  after.setStartAfter(divider);
  after.setEnd(root, root.childNodes.length);
  return { front: rangeText(before), back: rangeText(after) };
}

function pressKey(key: string) {
  const init = { key, code: key === " " ? "Space" : `Digit${key}`, bubbles: true, cancelable: true };
  (document.activeElement as HTMLElement | null)?.blur?.();
  document.dispatchEvent(new KeyboardEvent("keydown", init));
  document.dispatchEvent(new KeyboardEvent("keyup", init));
}

// Clicks "Show Answer" and returns the back side.
export async function revealAnswer(front: string): Promise<string> {
  const button = findButton("show");
  if (button) button.click();
  else pressKey(" ");
  const revealed = await waitFor(() => pageState() === "answer", 4000);
  if (!revealed) throw new Error("Antwort konnte nicht aufgedeckt werden.");
  await sleep(150);
  const card = readCard();
  if (card.back !== undefined) return card.back;
  // No <hr id=answer> (custom template): strip the question lines.
  return subtractLines(card.full, front) || card.full;
}

export function pressRating(rating: Rating) {
  const button = findButton(rating);
  if (button) button.click();
  else pressKey(RATING_KEY[rating]);
}
