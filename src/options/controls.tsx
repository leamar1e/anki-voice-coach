// Building blocks of the settings page, modelled on macOS settings: grouped
// rows with a label on the left and the control on the right.
import { ChevronsUpDown, Minus, Plus } from "lucide-preact";
import type { ComponentChildren } from "preact";
import { useId } from "preact/hooks";
import type { Option } from "../lib/settings";

interface GroupProps {
  title: string;
  note?: ComponentChildren;
  // Buttons below the group, for actions on the whole group.
  actions?: ComponentChildren;
  children: ComponentChildren;
}

export function Group({ title, note, actions, children }: GroupProps) {
  const titleId = useId();
  return (
    <section class="group" aria-labelledby={titleId}>
      <h2 id={titleId} class="group-title">{title}</h2>
      <div class="group-rows">{children}</div>
      {note && <p class="group-note">{note}</p>}
      {actions && <div class="actions">{actions}</div>}
    </section>
  );
}

interface RowProps {
  label: ComponentChildren;
  detail?: ComponentChildren;
  // Id of the control, so clicking the label focuses it.
  htmlFor?: string;
  children?: ComponentChildren;
}

export function Row({ label, detail, htmlFor, children }: RowProps) {
  return (
    <div class="row">
      <div class="row-label">
        {htmlFor ? <label for={htmlFor}>{label}</label> : <span>{label}</span>}
        {detail && <small>{detail}</small>}
      </div>
      {children}
    </div>
  );
}

interface SegmentedProps<T extends string> {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
}

// A choice between two or three equal options, as radio buttons.
export function Segmented<T extends string>({ label, options, value, onChange }: SegmentedProps<T>) {
  const name = useId();
  return (
    <div class="segmented" role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <label key={option.value}>
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
          />
          <span>{option.label}</span>
        </label>
      ))}
    </div>
  );
}

export function Toggle({ id, checked, onChange }: { id: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <input id={id} class="toggle" type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.currentTarget.checked)} />
  );
}

interface StepperProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format: (value: number) => string;
  onChange: (value: number) => void;
}

// 1.1 + 0.1 is 1.2000000000000002 in floating point; keep the step's decimals.
const decimalsOf = (step: number) => String(step).split(".")[1]?.length ?? 0;
const roundToStep = (value: number, step: number) => Number(value.toFixed(decimalsOf(step)));

export function Stepper({ label, value, min, max, step, format, onChange }: StepperProps) {
  const change = (direction: 1 | -1) => {
    const next = roundToStep(value + direction * step, step);
    onChange(Math.min(max, Math.max(min, next)));
  };
  return (
    <div class="stepper" role="group" aria-label={label}>
      <button type="button" aria-label={`${label} verringern`} disabled={value <= min} onClick={() => change(-1)}>
        <Minus size={14} aria-hidden="true" />
      </button>
      <output>{format(value)}</output>
      <button type="button" aria-label={`${label} erhöhen`} disabled={value >= max} onClick={() => change(1)}>
        <Plus size={14} aria-hidden="true" />
      </button>
    </div>
  );
}

interface SelectProps {
  id: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
}

// A native select that looks like a macOS pop-up button.
export function Select({ id, options, value, onChange }: SelectProps) {
  return (
    <span class="select">
      <select id={id} value={value} onChange={(e) => onChange(e.currentTarget.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
      <ChevronsUpDown size={14} aria-hidden="true" />
    </span>
  );
}

export function Button({ onClick, children }: { onClick: () => void; children: ComponentChildren }) {
  return (
    <button type="button" class="button" onClick={onClick}>
      {children}
    </button>
  );
}
