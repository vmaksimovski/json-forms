import { useState } from 'react';
import { rankWith, uiTypeIs } from '@jsonforms/core';
import { JsonFormsDispatch, useJsonForms, withJsonFormsLayoutProps } from '@jsonforms/react';

/** Resolve a `#/properties/a/properties/b` scope against the data object. */
function resolveScope(scope: string, data: any): any {
  const parts = scope.replace(/^#\//, '').split('/').filter((p) => p !== 'properties');
  return parts.reduce((acc, k) => (acc == null ? undefined : acc[k]), data);
}

/** Evaluate a Category's `rule` to decide if the page is shown (branching). */
function isCategoryVisible(cat: any, data: any, ajv: any): boolean {
  const rule = cat?.rule;
  if (!rule) return true;
  const cond = rule.condition;
  const value = resolveScope(cond.scope, data ?? {});
  let pass = false;
  try {
    pass = ajv ? ajv.validate(cond.schema, value) : true;
  } catch {
    pass = false;
  }
  if (cond.failWhenUndefined && value === undefined) pass = false;
  return rule.effect === 'HIDE' ? !pass : pass;
}

/**
 * Custom Categorization → wizard. We render only our own components, so we provide the stepper
 * ourselves: filter categories by their rule (so a page can branch in/out based on data),
 * show a step header, the current page's controls, and Back/Next.
 */
function StepperLayout(props: any) {
  const { uischema, schema, path, renderers, cells, visible } = props;
  const ctx = useJsonForms();
  const data = ctx.core?.data;
  const ajv = ctx.core?.ajv;
  const [step, setStep] = useState(0);

  if (visible === false) return null;

  const categories: any[] = (uischema.elements ?? []).filter((c: any) =>
    isCategoryVisible(c, data, ajv),
  );
  if (!categories.length) return null;

  const idx = Math.min(step, categories.length - 1);
  const current = categories[idx];

  return (
    <div className="stepper">
      <ol className="stepper-head">
        {categories.map((c, i) => (
          <li
            key={`${c.label}-${i}`}
            className={`stepper-step${i === idx ? ' stepper-step--active' : ''}${i < idx ? ' stepper-step--done' : ''}`}
          >
            <button type="button" className="stepper-dot" onClick={() => setStep(i)}>
              {i + 1}
            </button>
            <span className="stepper-label">{c.label}</span>
          </li>
        ))}
      </ol>

      <div className="ds-stack">
        {(current.elements ?? []).map((el: any, i: number) => (
          <JsonFormsDispatch
            key={i}
            uischema={el}
            schema={schema}
            path={path}
            renderers={renderers}
            cells={cells}
          />
        ))}
      </div>

      <div className="stepper-nav">
        <button
          type="button"
          className="theme-toggle"
          disabled={idx === 0}
          onClick={() => setStep(idx - 1)}
        >
          ← Back
        </button>
        {idx < categories.length - 1 && (
          <button type="button" className="ds-button" onClick={() => setStep(idx + 1)}>
            Next →
          </button>
        )}
      </div>
    </div>
  );
}

export const stepperTester = rankWith(10, uiTypeIs('Categorization'));
export const StepperRenderer = withJsonFormsLayoutProps(StepperLayout);
