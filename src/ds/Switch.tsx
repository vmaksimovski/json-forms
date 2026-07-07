interface SwitchProps {
  id?: string;
  checked?: boolean;
  label?: string;
  onChange: (checked: boolean) => void;
}

/** Accessible toggle switch (the "button" in the spec). */
export function Switch({ id, checked = false, label, onChange }: SwitchProps) {
  return (
    <button
      type="button"
      id={id}
      role="switch"
      aria-checked={checked}
      className={`ds-switch${checked ? ' ds-switch--on' : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span className="ds-switch-track">
        <span className="ds-switch-thumb" />
      </span>
      {label && <span className="ds-switch-label">{label}</span>}
    </button>
  );
}
