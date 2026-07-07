import { TIERS } from '../schema/tiers';

interface TierSliderProps {
  id?: string;
  value?: number;
  onChange: (tierIndex: number) => void;
  /** Tier labels for this field; defaults to the connection tiers. Driven by flow config. */
  tiers?: readonly string[];
}

/** Range input that snaps to discrete, labeled tiers. Stores the tier index (0..N). */
export function TierSlider({ id, value = 0, onChange, tiers = TIERS }: TierSliderProps) {
  const items = tiers.length ? tiers : TIERS;
  const max = items.length - 1;
  const safe = Math.min(Math.max(value ?? 0, 0), max);
  return (
    <div className="ds-slider">
      <input
        id={id}
        type="range"
        className="ds-range"
        min={0}
        max={max}
        step={1}
        value={safe}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <div className="ds-ticks">
        {items.map((label, i) => (
          <button
            type="button"
            key={label}
            className={`ds-tick${i === safe ? ' ds-tick--active' : ''}`}
            onClick={() => onChange(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="ds-slider-value">
        Selected: <strong>{items[safe]}</strong>
      </div>
    </div>
  );
}
