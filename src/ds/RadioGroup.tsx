interface RadioGroupProps {
  id?: string;
  name?: string;
  value?: string;
  options: string[];
  onChange: (value: string) => void;
  invalid?: boolean;
}

/** Single-choice radio list. */
export function RadioGroup({ id, name, value, options, onChange, invalid }: RadioGroupProps) {
  const groupName = name ?? id ?? 'radio';
  return (
    <div className={`ds-radio-group${invalid ? ' ds-radio-group--invalid' : ''}`} role="radiogroup">
      {options.map((opt) => (
        <label key={opt} className={`ds-radio${value === opt ? ' ds-radio--active' : ''}`}>
          <input
            type="radio"
            name={groupName}
            value={opt}
            checked={value === opt}
            onChange={() => onChange(opt)}
          />
          <span>{opt}</span>
        </label>
      ))}
    </div>
  );
}
