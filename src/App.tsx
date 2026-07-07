import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';

import { JsonFormsView } from './jsonforms/JsonFormsView';
import { RhfView } from './rhf/RhfView';
import { RjsfView } from './rjsf/RjsfView';
import { FlowRunner } from './server-driven/FlowRunner';
import { RhfUnusualSpend } from './server-driven/RhfUnusualSpend';

type TabKey = 'server' | 'jsonforms' | 'rhf' | 'rjsf';

const TABS: { key: TabKey; label: string; note: ReactNode }[] = [
  {
    key: 'server',
    label: '🔌 Server-driven',
    note: (
      <>
        A Python server compiles a <code>flows/*.yaml</code> file and hands the UI to the browser.
        Pick a flow below — switching or shipping a new one is a <strong>server change only</strong>.
        Toggle to "Hand-written (RHF)" to see what the same flow costs in code.
      </>
    ),
  },
  {
    key: 'jsonforms',
    label: 'JSONForms',
    note: (
      <>
        Form is pure config (<code>dataSchema</code> + <code>uiSchema</code>). Only our renderers are
        registered, so zero foreign markup leaks in. <strong>Recommended engine.</strong>
      </>
    ),
  },
  {
    key: 'rhf',
    label: 'React Hook Form',
    note: (
      <>
        Hand-written JSX with <code>Controller</code> + <code>zodResolver</code>. Total control, but
        every flow is new code — not config-driven.
      </>
    ),
  },
  {
    key: 'rjsf',
    label: 'RJSF',
    note: (
      <>
        Config-driven via custom widgets + a custom field + templates + <code>withTheme</code>. Works,
        but more override surface than JSONForms for the same result.
      </>
    ),
  },
];

function ServerDrivenTab() {
  const [mode, setMode] = useState<'engine' | 'rhf'>('engine');
  return (
    <>
      <div className="subtabs">
        <button
          className={`subtab${mode === 'engine' ? ' subtab--active' : ''}`}
          onClick={() => setMode('engine')}
        >
          Server-driven engine (JSONForms)
        </button>
        <button
          className={`subtab${mode === 'rhf' ? ' subtab--active' : ''}`}
          onClick={() => setMode('rhf')}
        >
          Hand-written (RHF)
        </button>
      </div>
      {mode === 'engine' ? (
        <FlowRunner />
      ) : (
        <>
          <p className="card-note">
            React Hook Form can't be server-driven — this single flow is a hand-written component
            (~140 lines + a zod schema). There's no flow picker here because the layout lives in code;
            every new flow is another file like this.
          </p>
          <RhfUnusualSpend />
        </>
      )}
    </>
  );
}

export default function App() {
  const [tab, setTab] = useState<TabKey>('server');
  const [theme, setTheme] = useState<'light' | 'midnight'>('light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const active = TABS.find((t) => t.key === tab)!;

  return (
    <div className="app">
      <header className="app-head">
        <h1 className="app-title">Server-driven intake forms</h1>
        <p className="app-sub">
          One declarative form, rendered through one in-house design system. For underwriting · fraud ·
          compliance · growth.
        </p>
      </header>

      <div className="app-toolbar">
        <div className="app-tabs">
          {TABS.map((t) => (
            <button
              key={t.key}
              className={`app-tab${t.key === tab ? ' app-tab--active' : ''}`}
              onClick={() => setTab(t.key)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <button
          className="theme-toggle"
          onClick={() => setTheme(theme === 'light' ? 'midnight' : 'light')}
        >
          {theme === 'light' ? '◐ Midnight theme' : '◑ Light theme'}
        </button>
      </div>

      <div className="card">
        <p className="card-note">{active.note}</p>
        {tab === 'server' && <ServerDrivenTab />}
        {tab === 'jsonforms' && <JsonFormsView />}
        {tab === 'rhf' && <RhfView />}
        {tab === 'rjsf' && <RjsfView />}
      </div>
    </div>
  );
}
