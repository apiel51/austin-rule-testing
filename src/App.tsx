import { useEffect, useState } from "react";
import type { ReactElement } from "react";
import { Playground } from "./components/Playground.tsx";
import { RuleCard } from "./components/RuleCard.tsx";
import { classifyRule } from "./rules/match.ts";
import { loadRules } from "./rules/load.ts";
import type { Rule } from "./rules/types.ts";
import { readDisabled, writeDisabled } from "./storage.ts";

const rules = loadRules();

type Scope = "all" | "always" | "glob";

export function App(): ReactElement {
  const [disabled, setDisabled] = useState<ReadonlySet<string>>(() => readDisabled());
  const [path, setPath] = useState("src/components/Button.test.tsx");
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<Scope>("all");
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    writeDisabled(disabled);
  }, [disabled]);

  useEffect(() => {
    if (!activeId) return;
    document.getElementById(`rule-${activeId}`)?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  }, [activeId, query, scope]);

  const visible = rules.filter((rule) => ruleVisible(rule, scope, query));
  const alwaysCount = rules.filter((rule) => rule.alwaysApply).length;
  const globCount = rules.filter((rule) => rule.globs.length > 0).length;

  function toggle(id: string): void {
    setDisabled((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function showRule(id: string): void {
    setQuery("");
    setScope("all");
    setActiveId(id);
  }

  return (
    <div className="page">
      <header className="masthead">
        <p className="eyebrow">.cursor/rules</p>
        <h1>Rules</h1>
        <p className="lede">
          Browse the Cursor rules in this repo, switch them on or off, and check which ones
          attach to a file path.
        </p>
      </header>
      <div className="layout">
        <main>
          <div className="toolbar">
            <label className="field grow" htmlFor="rule-search">
              Search rules
              <input
                id="rule-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Title, glob, or guidance"
              />
            </label>
            <div className="scopes" role="group" aria-label="Rule scope">
              <ScopeButton current={scope} value="all" count={rules.length} onSelect={setScope}>
                All
              </ScopeButton>
              <ScopeButton
                current={scope}
                value="always"
                count={alwaysCount}
                onSelect={setScope}
              >
                Always on
              </ScopeButton>
              <ScopeButton current={scope} value="glob" count={globCount} onSelect={setScope}>
                Globs
              </ScopeButton>
            </div>
            {disabled.size > 0 ? (
              <button type="button" className="text-button" onClick={() => setDisabled(new Set())}>
                Turn all on
              </button>
            ) : null}
          </div>
          {visible.length === 0 ? (
            <p className="empty-list">No rules match that search.</p>
          ) : (
            <div className="rule-list">
              {visible.map((rule) => (
                <RuleCard
                  key={rule.id}
                  rule={rule}
                  enabled={!disabled.has(rule.id)}
                  attachment={classifyRule(rule, path)}
                  current={activeId === rule.id}
                  onToggle={toggle}
                />
              ))}
            </div>
          )}
        </main>
        <Playground
          rules={rules}
          path={path}
          disabled={disabled}
          onPathChange={setPath}
          onFocusRule={showRule}
        />
      </div>
    </div>
  );
}

function ruleVisible(rule: Rule, scope: Scope, query: string): boolean {
  if (scope === "always" && !rule.alwaysApply) return false;
  if (scope === "glob" && rule.globs.length === 0) return false;
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  const haystack = [rule.title, rule.description, rule.body, rule.file, ...rule.globs]
    .join("\n")
    .toLowerCase();
  return haystack.includes(needle);
}

function ScopeButton({
  current,
  value,
  count,
  onSelect,
  children,
}: {
  current: Scope;
  value: Scope;
  count: number;
  onSelect: (scope: Scope) => void;
  children: string;
}): ReactElement {
  return (
    <button
      type="button"
      className="chip"
      aria-pressed={current === value}
      onClick={() => onSelect(value)}
    >
      {children}
      <span className="count">{count}</span>
    </button>
  );
}
