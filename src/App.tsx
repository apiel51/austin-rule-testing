import { useRef, useState, type JSX } from 'react';
import { PathSandbox } from './components/PathSandbox';
import { RuleCard } from './components/RuleCard';
import {
  decideRule,
  isEdited,
  overrideFromRule,
  type RuleOverride,
} from './lib/rules';
import { RULES } from './lib/loadRules';

type ScopeFilter = 'all' | 'applying' | 'idle';

const FILTERS: { id: ScopeFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'applying', label: 'Applying' },
  { id: 'idle', label: 'Not applying' },
];

export function App(): JSX.Element {
  const [filePath, setFilePath] = useState('src/lib/add.test.tsx');
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<ScopeFilter>('all');
  const [overrides, setOverrides] = useState<Record<string, RuleOverride>>(() =>
    Object.fromEntries(RULES.map((rule) => [rule.id, overrideFromRule(rule)])),
  );
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const copyTimer = useRef<number | null>(null);

  const decisions = RULES.map((rule) => {
    const override = overrides[rule.id] ?? overrideFromRule(rule);
    return { rule, override, decision: decideRule(filePath, override) };
  });

  const applying = decisions.filter((entry) => entry.decision.applies);
  const needle = query.trim().toLowerCase();
  const visible = decisions.filter((entry) => {
    if (scope === 'applying' && !entry.decision.applies) return false;
    if (scope === 'idle' && entry.decision.applies) return false;
    if (!needle) return true;
    const haystack = [
      entry.rule.title,
      entry.rule.description,
      entry.rule.file,
      entry.rule.bullets.join(' '),
      entry.rule.code ?? '',
      entry.override.glob,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(needle);
  });

  const dirty =
    decisions.some((entry) => isEdited(entry.rule, entry.override)) ||
    Object.values(checked).some(Boolean);

  function resetSession(): void {
    setOverrides(Object.fromEntries(RULES.map((rule) => [rule.id, overrideFromRule(rule)])));
    setChecked({});
    setCopyState('idle');
  }

  function copyApplying(): void {
    const text = applying
      .map((entry) => {
        const lines = [`## ${entry.rule.title}`];
        if (entry.rule.description) lines.push('', entry.rule.description);
        if (entry.rule.bullets.length > 0) {
          lines.push('', ...entry.rule.bullets.map((bullet) => `- ${bullet}`));
        }
        return lines.join('\n');
      })
      .join('\n\n');
    const payload = text || 'No rules apply to this path.';
    void navigator.clipboard.writeText(payload).then(
      () => {
        setCopyState('copied');
        if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
        copyTimer.current = window.setTimeout(() => setCopyState('idle'), 1600);
      },
      () => setCopyState('failed'),
    );
  }

  const pathLabel = filePath.trim() || 'an empty path';

  return (
    <>
      <a className="skip" href="#rules">
        Skip to rules
      </a>
      <main className="bench">
        <header className="masthead">
          <p className="kicker">austin-rule-testing</p>
          <p className="count">{RULES.length} rules</p>
        </header>
        <h1>Which rules fire?</h1>
        <p className="lede">
          These are the Cursor rules in <code>.cursor/rules</code>. Pick a path, then turn a rule
          off, switch always-apply, or edit its glob. Changes stay in this tab.
        </p>

        <PathSandbox filePath={filePath} onFilePath={setFilePath} />

        <section className="summary" aria-labelledby="summary-title">
          <div>
            <h2 id="summary-title">Applying now</h2>
            <p aria-live="polite">
              {applying.length} of {RULES.length} rules apply to <code>{pathLabel}</code>.
            </p>
          </div>
          <div className="summary-actions">
            <button type="button" onClick={copyApplying}>
              {copyState === 'copied'
                ? 'Copied'
                : copyState === 'failed'
                  ? 'Copy failed'
                  : 'Copy applying guidance'}
            </button>
            <button type="button" onClick={resetSession} disabled={!dirty}>
              Reset session
            </button>
          </div>
          {applying.length > 0 ? (
            <ul className="pills">
              {applying.map((entry) => (
                <li key={entry.rule.id}>
                  <a href={`#rule-${entry.rule.id}`}>{entry.rule.title}</a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="hint">Nothing applies. Include a rule or change the path.</p>
          )}
        </section>

        <div className="toolbar">
          <label className="field grow" htmlFor="rule-search">
            <span>Find in rules</span>
            <input
              id="rule-search"
              type="search"
              value={query}
              placeholder="glob, guidance, file name"
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <fieldset className="filters">
            <legend className="sr-only">Which rules to show</legend>
            {FILTERS.map((filter) => (
              <label key={filter.id} className={scope === filter.id ? 'filter selected' : 'filter'}>
                <input
                  type="radio"
                  name="rule-scope"
                  value={filter.id}
                  checked={scope === filter.id}
                  onChange={() => setScope(filter.id)}
                />
                {filter.label}
              </label>
            ))}
          </fieldset>
        </div>

        <div id="rules" className="rules">
          {visible.length === 0 ? (
            <p className="empty">No rules match this filter.</p>
          ) : (
            visible.map((entry) => (
              <RuleCard
                key={entry.rule.id}
                rule={entry.rule}
                filePath={filePath}
                override={entry.override}
                checked={checked}
                onOverride={(override) =>
                  setOverrides((current) => ({ ...current, [entry.rule.id]: override }))
                }
                onToggleCheck={(bulletId) =>
                  setChecked((current) => ({ ...current, [bulletId]: !current[bulletId] }))
                }
              />
            ))
          )}
        </div>
      </main>
    </>
  );
}
