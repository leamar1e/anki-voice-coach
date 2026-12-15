import clsx from "clsx";
import type { LucideIcon } from "lucide-preact";

interface IconButtonProps {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  // The one coloured button of the panel: Start.
  prominent?: boolean;
}

export function IconButton({ label, icon: Icon, onClick, prominent = false }: IconButtonProps) {
  return (
    <button type="button" class={clsx("icon-button", prominent && "prominent")} aria-label={label} title={label} onClick={onClick}>
      <Icon size={16} strokeWidth={2.25} aria-hidden="true" />
    </button>
  );
}
