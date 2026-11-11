const DEFAULTS = {
  apiKey: "",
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

const fields = Object.keys(DEFAULTS);

chrome.storage.local.get(DEFAULTS).then((s) => {
  for (const k of fields) {
    const el = document.getElementById(k);
    if (el.type === "checkbox") el.checked = !!s[k];
    else el.value = s[k];
  }
});

document.getElementById("save").addEventListener("click", async () => {
  const out = {};
  for (const k of fields) {
    const el = document.getElementById(k);
    if (el.type === "checkbox") out[k] = el.checked;
    else if (el.type === "number") out[k] = Number(el.value);
    else out[k] = el.value.trim();
  }
  await chrome.storage.local.set(out);
  const saved = document.getElementById("saved");
  saved.textContent = "Gespeichert ✓";
  setTimeout(() => (saved.textContent = ""), 2000);
});

function keyHint() {
  const k = document.getElementById("apiKey").value.trim();
  const hint = document.getElementById("keyHint");
  if (!k) hint.textContent = "";
  else if (!k.startsWith("sk-ant-api")) hint.textContent = "⚠ Ein Claude-API-Key beginnt mit „sk-ant-api…“. Das hier sieht nicht danach aus.";
  else if (k.length < 80) hint.textContent = "⚠ Der Key ist zu kurz (" + k.length + " Zeichen) – echte Keys haben ca. 100+. Wurde er vollständig kopiert?";
  else hint.textContent = "Format sieht gut aus (" + k.length + " Zeichen).";
}
document.getElementById("apiKey").addEventListener("input", keyHint);
chrome.storage.local.get({ apiKey: "" }).then(() => setTimeout(keyHint, 50));

document.getElementById("testKey").addEventListener("click", async () => {
  const out = document.getElementById("testResult");
  out.textContent = "Teste …";
  const res = await chrome.runtime.sendMessage({
    type: "testKey",
    apiKey: document.getElementById("apiKey").value.trim(),
    model: document.getElementById("model").value,
  });
  out.textContent = res?.ok ? "✓ Key funktioniert mit diesem Modell." : "✗ " + (res?.error || "Unbekannter Fehler");
});
