import type { ChangeEvent } from 'react';

interface FileUploadProps {
  id?: string;
  /** We store file names (JSON-serializable) for the demo; in prod this is an upload token/URL. */
  value?: string[];
  onChange: (fileNames: string[]) => void;
  onBlur?: () => void;
  accept?: string;
  invalid?: boolean;
}

/**
 * Multi-document collector. Opinionated by design: it always supports many files and reports
 * a simple string[] value, so the *validation* (count, required, later: type/size/content
 * checks server-side) stays declarative in the schema rather than in per-form code.
 */
export function FileUpload({ id, value = [], onChange, onBlur, accept, invalid }: FileUploadProps) {
  const handleAdd = (e: ChangeEvent<HTMLInputElement>) => {
    const added = Array.from(e.target.files ?? []).map((f) => f.name);
    if (added.length) onChange([...value, ...added]);
    onBlur?.();
    e.target.value = '';
  };
  const removeAt = (idx: number) => onChange(value.filter((_, i) => i !== idx));

  return (
    <div className={`ds-upload${invalid ? ' ds-upload--invalid' : ''}`}>
      <label className="ds-upload-drop" htmlFor={id}>
        <span>
          Drop documents here or <strong>browse</strong>
        </span>
        <input
          id={id}
          type="file"
          multiple
          accept={accept}
          className="ds-upload-input"
          onChange={handleAdd}
        />
      </label>
      {value.length > 0 && (
        <ul className="ds-upload-list">
          {value.map((name, i) => (
            <li key={`${name}-${i}`} className="ds-upload-item">
              <span className="ds-upload-name">{name}</span>
              <button
                type="button"
                className="ds-upload-remove"
                aria-label={`Remove ${name}`}
                onClick={() => removeAt(i)}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
