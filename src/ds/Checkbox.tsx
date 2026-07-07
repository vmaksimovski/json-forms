interface CheckboxProps {
  id?: string;
  checked?: boolean;
  label?: string;
  invalid?: boolean;
  onChange: (checked: boolean) => void;
}

/** Square checkbox + statement. Used for attestations (required-true is enforced in schema). */
export function Checkbox({ id, checked = false, label, invalid, onChange }: CheckboxProps) {
  return (
    <label className={`ds-checkbox${invalid ? ' ds-checkbox--invalid' : ''}`} htmlFor={id}>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      {label && <span className="ds-checkbox-label">{label}</span>}
    </label>
  );
}
