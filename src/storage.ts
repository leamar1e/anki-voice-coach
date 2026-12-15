// chrome.storage.local holds the settings and the learned rules (CLAUDE.md).
// The background worker and the settings page read and write them here.
import { CLAUDE_MD_TEMPLATE } from "./lib/claudeMd";
import { DEFAULT_SETTINGS, type Settings } from "./lib/settings";

export async function readSettings(): Promise<Settings> {
  return { ...DEFAULT_SETTINGS, ...(await chrome.storage.local.get<Settings>(DEFAULT_SETTINGS)) };
}

export function saveSettings(changes: Partial<Settings>): Promise<void> {
  return chrome.storage.local.set<Settings>(changes);
}

export async function readClaudeMd(): Promise<string> {
  const { claudeMd } = await chrome.storage.local.get<{ claudeMd: string }>({ claudeMd: "" });
  return claudeMd || CLAUDE_MD_TEMPLATE;
}

export function saveClaudeMd(claudeMd: string): Promise<void> {
  return chrome.storage.local.set({ claudeMd });
}
