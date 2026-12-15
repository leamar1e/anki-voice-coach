import { useSignal } from "@preact/signals";
import { Check, X } from "lucide-preact";
import { MODELS, type Connection, type Effort, type Option, type Settings, apiKeyProblem, modelLabel } from "../lib/settings";
import { sendMessage } from "../messages";
import { Button, Group, Row, Segmented, Select } from "./controls";
import { setConnection, update } from "./store";

const CONNECTIONS: Option<Connection>[] = [
  { value: "direct", label: "Anthropic-API" },
  { value: "proxy", label: "Lokaler Proxy" },
];

const EFFORTS: Option<Effort>[] = [
  { value: "low", label: "Niedrig" },
  { value: "medium", label: "Mittel" },
  { value: "high", label: "Hoch" },
];

type TestState = { kind: "idle" } | { kind: "running" } | { kind: "ok"; model: string } | { kind: "failed"; error: string };

function TestResult({ test }: { test: TestState }) {
  switch (test.kind) {
    case "idle": return <span class="muted">Noch nicht getestet</span>;
    case "running": return <span class="muted">Teste …</span>;
    case "ok": return <span class="status-ok"><Check size={14} aria-hidden="true" />Verbunden mit {test.model}</span>;
    case "failed": return <span class="status-failed"><X size={14} aria-hidden="true" />{test.error}</span>;
  }
}

export function ConnectionSection({ settings }: { settings: Settings }) {
  const test = useSignal<TestState>({ kind: "idle" });
  const proxy = settings.connection === "proxy";
  const keyProblem = proxy ? null : apiKeyProblem(settings.apiKey);

  const testConnection = async () => {
    test.value = { kind: "running" };
    const response = await sendMessage({ type: "testKey", settings });
    test.value = response.ok ? { kind: "ok", model: modelLabel(settings.model) } : { kind: "failed", error: response.error };
  };

  const privacyNote = proxy
    ? "Der Token geht als „Authorization: Bearer …“ nur an die Proxy-Adresse, zum Beispiel ein LiteLLM-Gateway auf diesem Rechner."
    : "Der Key bleibt in dieser Erweiterung und geht nur an api.anthropic.com. Ein Claude-Pro-Abo enthält keinen API-Zugang; Keys gibt es unter console.anthropic.com.";

  return (
    <Group title="Verbindung zu Claude" note={privacyNote}>
      <Row label="Verbindung">
        <Segmented label="Verbindung" options={CONNECTIONS} value={settings.connection} onChange={setConnection} />
      </Row>
      {proxy && (
        <Row label="Proxy-Adresse" detail="Ohne /v1, wie ANTHROPIC_BASE_URL in Claude Code" htmlFor="baseUrl">
          <input
            id="baseUrl"
            class="field"
            type="url"
            placeholder="http://localhost:4000"
            value={settings.baseUrl}
            onChange={(e) => update({ baseUrl: e.currentTarget.value.trim() })}
          />
        </Row>
      )}
      <Row label={proxy ? "Proxy-Token" : "API-Key"} detail={keyProblem} htmlFor="apiKey">
        <input
          id="apiKey"
          class="field secret"
          type="password"
          autocomplete="off"
          placeholder={proxy ? "Token für den Proxy" : "sk-ant-api03-…"}
          value={settings.apiKey}
          onChange={(e) => update({ apiKey: e.currentTarget.value.trim() })}
        />
      </Row>
      <Row label="Modell" htmlFor="model">
        <Select id="model" options={MODELS[settings.connection]} value={settings.model} onChange={(model) => update({ model })} />
      </Row>
      <Row label="Denk-Aufwand" detail="Niedrig antwortet am schnellsten">
        <Segmented label="Denk-Aufwand" options={EFFORTS} value={settings.effort} onChange={(effort) => update({ effort })} />
      </Row>
      <Row label={<TestResult test={test.value} />}>
        <Button onClick={testConnection}>Verbindung testen</Button>
      </Row>
    </Group>
  );
}
