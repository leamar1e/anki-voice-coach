const DEFAULTS = {
  apiKey: "",
  connection: "direct",
  baseUrl: "http://localhost:6655/anthropic",
  model: "claude-opus-5-5",
  effort: "low",
  lang: "de-DE",
  autoConfirmSeconds: 4,
  answerPauseSeconds: 2.5,
  readQuestion: true,
  readAnswer: false,
  speakFeedback: true,
  speechRate: 1.1,
};

const MODELS = {
  direct: [
    ["claude-opus-5-5", "Claude Opus 5.5 (beste Bewertung)"],
    ["claude-sonnet-5-5", "Claude Sonnet 5.5 (schneller, günstiger)"],
    ["claude-haiku-5-5", "Claude Haiku 5.5 (am schnellsten, am günstigsten)"],
  ],
  proxy: [
    ["claude-sonnet-4-6", "Claude Sonnet 4.6 (empfohlen)"],
    ["claude-opus-4-8", "Claude Opus 4.8 (gründlich, langsamer)"],
    ["claude-haiku-4-5", "Claude Haiku 4.5 (am schnellsten)"],
  ],
};

const fields = Object.keys(DEFAULTS);
const $ = (id) => document.getElementById(id);

function fillModels(conn, selected) {
  const list = MODELS[conn] || MODELS.direct;
  $("model").innerHTML = list.map(([v, l]) => `<option value="${v}">${l}</option>`).join("");
  $("model").value = list.some(([v]) => v === selected) ? selected : list[0][0];
}

function updateConnectionUi() {
  const proxy = $("connection").value === "proxy";
  $("proxyBox").hidden = !proxy;
  $("keyLabel").textContent = proxy ? "Proxy-Token" : "Claude API-Key";
  $("apiKey").placeholder = proxy ? "Token für den Proxy" : "sk-ant-api03-…";
  $("keyHelp").innerHTML = proxy
    ? "Der Token, den du auch in Claude Code als ANTHROPIC_AUTH_TOKEN nutzt. Er wird als „Authorization: Bearer …“ an den Proxy geschickt."
    : "Erstellen unter console.anthropic.com → API Keys → „Create Key“. Ein Claude-Pro-Abo enthält <b>keinen</b> API-Zugang.";
  keyHint();
}

function keyHint() {
  const k = $("apiKey").value.trim();
  const hint = $("keyHint");
  if (!k || $("connection").value === "proxy") hint.textContent = "";
  else if (!k.startsWith("sk-ant-api")) hint.textContent = "⚠ Ein Claude-API-Key beginnt mit „sk-ant-api…“. Für Hai Proxy oben „Lokaler Proxy“ wählen.";
  else if (k.length < 80) hint.textContent = "⚠ Der Key ist zu kurz (" + k.length + " Zeichen). Wurde er vollständig kopiert?";
  else hint.textContent = "Format sieht gut aus.";
}

function readForm() {
  const out = {};
  for (const k of fields) {
    const el = $(k);
    if (el.type === "checkbox") out[k] = el.checked;
    else if (el.type === "number") out[k] = Number(String(el.value).replace(",", "."));
    else out[k] = el.value.trim();
  }
  return out;
}

chrome.storage.local.get(DEFAULTS).then((s) => {
  for (const k of fields) {
    if (k === "model") continue;
    const el = $(k);
    if (el.type === "checkbox") el.checked = !!s[k];
    else el.value = s[k];
  }
  fillModels(s.connection, s.model);
  updateConnectionUi();
});

$("connection").addEventListener("change", () => {
  fillModels($("connection").value, $("model").value);
  updateConnectionUi();
});
$("apiKey").addEventListener("input", keyHint);

$("save").addEventListener("click", async () => {
  await chrome.storage.local.set(readForm());
  $("saved").textContent = "Gespeichert ✓";
  setTimeout(() => ($("saved").textContent = ""), 2000);
});

$("testKey").addEventListener("click", async () => {
  $("testResult").textContent = "Teste …";
  const res = await chrome.runtime.sendMessage({ type: "testKey", settings: readForm() });
  $("testResult").textContent = res?.ok ? "✓ Verbindung und Modell funktionieren." : "✗ " + (res?.error || "Unbekannter Fehler");
});

// ---- CLAUDE.md
chrome.runtime.sendMessage({ type: "getClaudeMd" }).then((r) => { $("claudeMd").value = r?.md || ""; });
const flash = (t) => { $("mdSaved").textContent = t; setTimeout(() => ($("mdSaved").textContent = ""), 2500); };
$("saveMd").addEventListener("click", async () => {
  await chrome.storage.local.set({ claudeMd: $("claudeMd").value });
  flash("Gespeichert ✓");
});
$("exportMd").addEventListener("click", () => {
  const blob = new Blob([$("claudeMd").value], { type: "text/markdown" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "CLAUDE.md";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});
$("importMd").addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  $("claudeMd").value = await file.text();
  await chrome.storage.local.set({ claudeMd: $("claudeMd").value });
  flash("Importiert ✓");
  e.target.value = "";
});
// Rules learned while this page is open show up live.
chrome.storage.onChanged.addListener((changes) => {
  if (changes.claudeMd && document.activeElement !== $("claudeMd")) $("claudeMd").value = changes.claudeMd.newValue || "";
});
