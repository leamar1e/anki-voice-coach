import { LANGUAGES, type Settings } from "../lib/settings";
import { Group, Row, Select, Stepper, Toggle } from "./controls";
import { update } from "./store";

const seconds = (value: number) => `${value.toLocaleString("de-DE")} s`;
const factor = (value: number) => `${value.toLocaleString("de-DE", { minimumFractionDigits: 1 })}×`;

export function StudySection({ settings }: { settings: Settings }) {
  return (
    <Group title="Abfrage">
      <Row label="Sprache" detail="Spracherkennung und Vorlesen" htmlFor="lang">
        <Select id="lang" options={LANGUAGES} value={settings.lang} onChange={(lang) => update({ lang })} />
      </Row>
      <Row label="Antwort abschicken nach Sprechpause">
        <Stepper
          label="Sprechpause"
          value={settings.answerPauseSeconds}
          min={1}
          max={10}
          step={0.5}
          format={seconds}
          onChange={(answerPauseSeconds) => update({ answerPauseSeconds })}
        />
      </Row>
      <Row label="Bewertung automatisch übernehmen" detail="0 s = nur mit „okay“">
        <Stepper
          label="Automatisch übernehmen"
          value={settings.autoConfirmSeconds}
          min={0}
          max={30}
          step={1}
          format={seconds}
          onChange={(autoConfirmSeconds) => update({ autoConfirmSeconds })}
        />
      </Row>
    </Group>
  );
}

export function ReadAloudSection({ settings }: { settings: Settings }) {
  return (
    <Group title="Vorlesen">
      <Row label="Frage vorlesen" htmlFor="readQuestion">
        <Toggle id="readQuestion" checked={settings.readQuestion} onChange={(readQuestion) => update({ readQuestion })} />
      </Row>
      <Row label="Claudes Feedback vorlesen" htmlFor="speakFeedback">
        <Toggle id="speakFeedback" checked={settings.speakFeedback} onChange={(speakFeedback) => update({ speakFeedback })} />
      </Row>
      <Row label="Lösung vorlesen, wenn die Antwort falsch war" htmlFor="readAnswer">
        <Toggle id="readAnswer" checked={settings.readAnswer} onChange={(readAnswer) => update({ readAnswer })} />
      </Row>
      <Row label="Tempo">
        <Stepper
          label="Vorlese-Tempo"
          value={settings.speechRate}
          min={0.5}
          max={2}
          step={0.1}
          format={factor}
          onChange={(speechRate) => update({ speechRate })}
        />
      </Row>
    </Group>
  );
}
