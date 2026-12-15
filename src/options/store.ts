// State of the settings page. Every change is saved at once; the toolbar
// shows "Gespeichert" for a moment.
import { signal } from "@preact/signals";
import { MODELS, type Settings } from "../lib/settings";
import { readClaudeMd, readSettings, saveClaudeMd, saveSettings } from "../storage";

export const settings = signal<Settings | null>(null);
export const claudeMd = signal("");
export const justSaved = signal(false);

let savedTimer: ReturnType<typeof setTimeout> | undefined;

function flashSaved() {
  justSaved.value = true;
  clearTimeout(savedTimer);
  savedTimer = setTimeout(() => (justSaved.value = false), 2000);
}

export async function load() {
  [settings.value, claudeMd.value] = await Promise.all([readSettings(), readClaudeMd()]);
  // Rules learned while this page is open appear without a reload.
  chrome.storage.onChanged.addListener((changes) => {
    if (changes.claudeMd) claudeMd.value = String(changes.claudeMd.newValue ?? "");
  });
}

export async function update(changes: Partial<Settings>) {
  if (!settings.value) return;
  settings.value = { ...settings.value, ...changes };
  await saveSettings(changes);
  flashSaved();
}

// Switching the connection keeps the model if the new list offers it.
export function setConnection(connection: Settings["connection"]) {
  const models = MODELS[connection];
  const model = models.some((m) => m.value === settings.value?.model) ? settings.value?.model : models[0]?.value;
  return update({ connection, model });
}

export async function updateClaudeMd(md: string) {
  claudeMd.value = md;
  await saveClaudeMd(md);
  flashSaved();
}
