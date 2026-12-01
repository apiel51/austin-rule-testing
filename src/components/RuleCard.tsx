import { useRef, useState, type JSX } from 'react';
import {
  decideRule,
  isEdited,
  type ParsedRule,
  type RuleOverride,
} from '../lib/rules';

type RuleCardProps = {
  rule: ParsedRule;
  filePath: string;
  override: RuleOverride;
  checked: Record<string, boolean>;
  onOverride: (override: RuleOverride) => void;
  onToggleCheck: (bulletId: string) => void;
};

export function RuleCard({
  rule,
  filePath,
  override,
  checked,
  onOverride,
  onToggleCheck,
}: RuleCardProps): JSX.Element {
  const decision = decideRule(filePath, override);
  const edited = isEdited(rule, override);
  const checkedCount = rule.bullets.filter((_, index) => checked[bulletId(rule.id, index)]).length;
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const copyTimer = useRef<number | null>(null);

  function copyExample(): void {
    if (!rule.code) return;
    void navigator.clipboard.writeText(rule.code).then(
      () => {
        setCopyState('copied');
        if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
        copyTimer.current = window.setTimeout(() => setCopyState('idle'), 1600);
      },
      () => setCopyState('failed'),
    );
  }

  return (
    <article
      id={`rule-${rule.id}`}
      className={decision.applies ? 'card applies' : 'card'}
      aria-labelledby={`rule-title-${rule.id}`}
    >
      <header className="card-head">
        <p className={decision.applies ? 'status applies' : 'status idle'}>
          {decision.applies ? 'Applies' : 'Does not apply'}
        </p>
        <p className="file-name">
          <code>{rule.file}</code>
          {edited ? <span className="edited">Edited</span> : null}
        </p>
      </header>
      <h2 id={`rule-title-${rule.id}`}>{rule.title}</h2>
      {rule.description ? <p className="description">{rule.description}</p> : null}
      <p className="reason">{decision.reason}</p>
      <p className="file-fact">
        {rule.alwaysApply
          ? 'The file sets alwaysApply: true.'
          : `The file glob is ${rule.globs || 'empty'}.`}
      </p>

      <div className="controls">
        <div className="toggle">
          <button
            id={`include-${rule.id}`}
            type="button"
            role="switch"
            className="switch"
            aria-checked={override.enabled}
            onClick={() => onOverride({ ...override, enabled: !override.enabled })}
          >
            <span className="knob" />
          </button>
          <label htmlFor={`include-${rule.id}`}>Include</label>
        </div>
        <div className="toggle">
          <button
            id={`always-${rule.id}`}
            type="button"
            role="switch"
            className="switch"
            aria-checked={override.alwaysApply}
            onClick={() => onOverride({ ...override, alwaysApply: !override.alwaysApply })}
          >
            <span className="knob" />
          </button>
          <label htmlFor={`always-${rule.id}`}>Always apply</label>
        </div>
      </div>

      <label className="field" htmlFor={`glob-${rule.id}`}>
        <span>Glob for this session</span>
        <input
          id={`glob-${rule.id}`}
          type="text"
          value={override.glob}
          disabled={override.alwaysApply}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          aria-describedby={override.alwaysApply ? `glob-hint-${rule.id}` : undefined}
          onChange={(event) => onOverride({ ...override, glob: event.target.value })}
        />
      </label>
      {override.alwaysApply ? (
        <p className="hint" id={`glob-hint-${rule.id}`}>
          The glob is unused while always apply is on.
        </p>
      ) : null}

      {rule.bullets.length > 0 ? (
        <fieldset className="guidance">
          <legend>
            Guidance
            <span>
              {checkedCount} of {rule.bullets.length} checked
            </span>
          </legend>
          <ul>
            {rule.bullets.map((bullet, index) => {
              const id = bulletId(rule.id, index);
              return (
                <li key={id}>
                  <label className="check" htmlFor={id}>
                    <input
                      id={id}
                      type="checkbox"
                      checked={Boolean(checked[id])}
                      onChange={() => onToggleCheck(id)}
                    />
                    <span>{bullet}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>
      ) : null}

      {rule.code ? (
        <div className="example">
          <div className="example-bar">
            <p>Example{rule.codeLanguage ? ` · ${rule.codeLanguage}` : ''}</p>
            <button type="button" onClick={copyExample}>
              {copyState === 'copied' ? 'Copied' : copyState === 'failed' ? 'Copy failed' : 'Copy'}
            </button>
          </div>
          <pre>
            <code>{rule.code}</code>
          </pre>
        </div>
      ) : null}

      <details className="source">
        <summary>Rule file</summary>
        <pre>
          <code>{rule.raw}</code>
        </pre>
      </details>
    </article>
  );
}

function bulletId(ruleId: string, index: number): string {
  return `${ruleId}-bullet-${index}`;
}
