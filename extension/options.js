(() => {
  // src/lib/settings.js
  var DEFAULT_SETTINGS = {
    apiKey: "",
    // "direct": api.anthropic.com with x-api-key. "proxy": a local gateway that
    // speaks the Anthropic API, with Authorization: Bearer.
    connection: "direct",
    baseUrl: "",
    model: "claude-opus-5-5",
    effort: "low",
    lang: "de-DE",
    autoConfirmSeconds: 4,
    answerPauseSeconds: 2.5,
    readQuestion: true,
    readAnswer: false,
    speakFeedback: true,
    speechRate: 1.1
  };
  var MODELS = {
    direct: [
      ["claude-opus-5-5", "Claude Opus 5.5 (beste Bewertung)"],
      ["claude-sonnet-5-5", "Claude Sonnet 5.5 (schneller, g\xFCnstiger)"],
      ["claude-haiku-5-5", "Claude Haiku 5.5 (am schnellsten, am g\xFCnstigsten)"]
    ],
    // Gateways often lag behind the API, so older models are offered too.
    proxy: [
      ["claude-opus-5-5", "Claude Opus 5.5"],
      ["claude-sonnet-5-5", "Claude Sonnet 5.5"],
      ["claude-haiku-5-5", "Claude Haiku 5.5"],
      ["claude-opus-4-8", "Claude Opus 4.8"],
      ["claude-sonnet-4-6", "Claude Sonnet 4.6"],
      ["claude-haiku-4-5", "Claude Haiku 4.5"]
    ]
  };

  // src/options.js
  var fields = Object.keys(DEFAULT_SETTINGS);
  var $ = (id) => document.getElementById(id);
  function fillModels(conn, selected) {
    const list = MODELS[conn] || MODELS.direct;
    $("model").innerHTML = list.map(([v, l]) => `<option value="${v}">${l}</option>`).join("");
    $("model").value = list.some(([v]) => v === selected) ? selected : list[0][0];
  }
  function updateConnectionUi() {
    const proxy = $("connection").value === "proxy";
    $("proxyBox").hidden = !proxy;
    $("keyLabel").textContent = proxy ? "Proxy-Token" : "Claude API-Key";
    $("apiKey").placeholder = proxy ? "Token f\xFCr den Proxy" : "sk-ant-api03-\u2026";
    $("keyHelp").innerHTML = proxy ? "Der Token, den du auch in Claude Code als ANTHROPIC_AUTH_TOKEN nutzt. Er wird als \u201EAuthorization: Bearer \u2026\u201C an den Proxy geschickt." : "Erstellen unter console.anthropic.com \u2192 API Keys \u2192 \u201ECreate Key\u201C. Ein Claude-Pro-Abo enth\xE4lt <b>keinen</b> API-Zugang.";
    keyHint();
  }
  function keyHint() {
    const k = $("apiKey").value.trim();
    const hint = $("keyHint");
    if (!k || $("connection").value === "proxy") hint.textContent = "";
    else if (!k.startsWith("sk-ant-api")) hint.textContent = "\u26A0 Ein Claude-API-Key beginnt mit \u201Esk-ant-api\u2026\u201C. F\xFCr den Token eines Proxys oben \u201ELokaler Proxy\u201C w\xE4hlen.";
    else if (k.length < 80) hint.textContent = "\u26A0 Der Key ist zu kurz (" + k.length + " Zeichen). Wurde er vollst\xE4ndig kopiert?";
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
  chrome.storage.local.get(DEFAULT_SETTINGS).then((s) => {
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
    $("saved").textContent = "Gespeichert \u2713";
    setTimeout(() => $("saved").textContent = "", 2e3);
  });
  $("testKey").addEventListener("click", async () => {
    $("testResult").textContent = "Teste \u2026";
    const res = await chrome.runtime.sendMessage({ type: "testKey", settings: readForm() });
    $("testResult").textContent = res?.ok ? "\u2713 Verbindung und Modell funktionieren." : "\u2717 " + (res?.error || "Unbekannter Fehler");
  });
  chrome.runtime.sendMessage({ type: "getClaudeMd" }).then((r) => {
    $("claudeMd").value = r?.md || "";
  });
  var flash = (t) => {
    $("mdSaved").textContent = t;
    setTimeout(() => $("mdSaved").textContent = "", 2500);
  };
  $("saveMd").addEventListener("click", async () => {
    await chrome.storage.local.set({ claudeMd: $("claudeMd").value });
    flash("Gespeichert \u2713");
  });
  $("exportMd").addEventListener("click", () => {
    const blob = new Blob([$("claudeMd").value], { type: "text/markdown" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "CLAUDE.md";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1e3);
  });
  $("importMd").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    $("claudeMd").value = await file.text();
    await chrome.storage.local.set({ claudeMd: $("claudeMd").value });
    flash("Importiert \u2713");
    e.target.value = "";
  });
  chrome.storage.onChanged.addListener((changes) => {
    if (changes.claudeMd && document.activeElement !== $("claudeMd")) $("claudeMd").value = changes.claudeMd.newValue || "";
  });
})();
