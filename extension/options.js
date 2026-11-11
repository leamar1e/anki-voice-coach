const DEFAULTS = {
  apiKey: "",
  model: "claude-opus-5-5",
  effort: "low",
  lang: "de-DE",
  autoConfirmSeconds: 4,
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
