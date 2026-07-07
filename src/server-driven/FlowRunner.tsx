import { useEffect, useState } from 'react';
import { JsonForms } from '@jsonforms/react';

import { engineRenderers } from '../engine/renderers';
import { Button } from '../ds/Button';
import { ResultCard } from '../ds/ResultCard';
import bundled from './flows.generated.json';

const SERVER = 'http://localhost:8000';
const FLOWS = bundled as Record<string, any>;

/**
 * Renders whatever flow the Python server hands back. Tries the live server first; falls back
 * to the compiled JSON bundled at build time so the demo still runs with the server offline.
 * Switching flows or shipping a new one is a server change only — this component never changes.
 */
export function FlowRunner() {
  const ids = Object.keys(FLOWS);
  const [flowId, setFlowId] = useState('transaction_review');
  const [flow, setFlow] = useState<any>(null);
  const [source, setSource] = useState<'server' | 'bundled'>('bundled');
  const [data, setData] = useState<any>({});
  const [errors, setErrors] = useState<any[]>([]);
  const [submitted, setSubmitted] = useState<any>(null);

  useEffect(() => {
    let cancelled = false;
    setSubmitted(null);
    setData({});
    setErrors([]);
    setFlow(null);
    fetch(`${SERVER}/flows/${flowId}`)
      .then((r) => {
        if (!r.ok) throw new Error('bad status');
        return r.json();
      })
      .then((f) => {
        if (!cancelled) {
          setFlow(f);
          setSource('server');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFlow(FLOWS[flowId]);
          setSource('bundled');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [flowId]);

  if (!flow) return <p className="card-note">Loading flow…</p>;
  const valid = errors.length === 0;

  return (
    <>
      <div className="flow-bar">
        <span className="ds-label">Flow</span>
        <select
          className="ds-select-native"
          value={flowId}
          onChange={(e) => setFlowId(e.target.value)}
        >
          {ids.map((id) => (
            <option key={id} value={id}>
              {FLOWS[id].title}
            </option>
          ))}
        </select>
        <span className={`flow-source flow-source--${source}`}>
          {source === 'server' ? '● live from Python server' : '○ bundled fallback (server offline)'}
        </span>
      </div>

      {flow.description && <p className="card-note">{flow.description}</p>}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) setSubmitted(data);
        }}
      >
        <JsonForms
          schema={flow.dataSchema}
          uischema={flow.uiSchema}
          data={data}
          renderers={engineRenderers}
          onChange={({ data, errors }) => {
            setData(data);
            setErrors(errors ?? []);
          }}
        />
        <Button type="submit" disabled={!valid}>
          {flow.submitLabel}
        </Button>
        <ResultCard data={submitted} />
      </form>
    </>
  );
}
