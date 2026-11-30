import { useState } from "react";
import type { ReactElement } from "react";
import { buildContext } from "../rules/context.ts";
import { classifyRule } from "../rules/match.ts";
import type { Attachment, Rule } from "../rules/types.ts";

const SAMPLES = [
  { label: "Component", path: "src/components/Button.tsx" },
  { label: "Test", path: "src/components/Button.test.tsx" },
  { label: "Spec", path: "src/utils/parse.spec.ts" },
  { label: "Markdown", path: "README.md" },
] as const;

type PlaygroundProps = {
  rules: readonly Rule[];
  path: string;
  disabled: ReadonlySet<string>;
  onPathChange: (path: string) => void;
  onFocusRule: (id: string) => void;
};

type Row = {
  rule: Rule;
  attachment: Attachment;
  enabled: boolean;
  included: boolean;
};

export function Playground({
  rules,
  path,
  disabled,
  onPathChange,
  onFocusRule,
}: PlaygroundProps): ReactElement {
  const rows = rules.map((rule) => toRow(rule, path, disabled));
  const included = rows.filter((row) => row.included).map((row) => row.rule);
  const suppressed = rows.filter((row) => !row.enabled && row.attachment.status === "attached").length;
  const context = buildContext(included);
  const [copiedValue, setCopiedValue] = useState<string | null>(null);
  const [failedValue, setFailedValue] = useState<string | null>(null);
  const copied = copiedValue === context && context.length > 0;
  const copyError = failedValue === context && !copied;

  async function copyContext(): Promise<void> {
    const ok = await writeClipboard(context);
    setCopiedValue(ok ? context : null);
    setFailedValue(ok ? null : context);
  }

  return (
    <section className="playground" aria-labelledby="playground-title">
      <h2 id="playground-title">Check a path</h2>
      <p className="panel-copy">
        Always-on rules attach to every file. Glob rules attach when the path matches.
      </p>
      <label className="field" htmlFor="file-path">
        File path
        <input
          id="file-path"
          value={path}
          onChange={(event) => onPathChange(event.target.value)}
          placeholder="src/components/Button.tsx"
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
        />
      </label>
      <div className="samples" role="group" aria-label="Sample paths">
        {SAMPLES.map((sample) => (
          <button
            key={sample.path}
            type="button"
            className="chip"
            aria-pressed={path === sample.path}
            onClick={() => onPathChange(sample.path)}
          >
            {sample.label}
          </button>
        ))}
      </div>
      <p className="summary" aria-live="polite">
        {summary(included.length, suppressed, path)}
      </p>
      <ul className="result-list">
        {rows.map((row) => (
          <li key={row.rule.id}>
            <button type="button" className="result" onClick={() => onFocusRule(row.rule.id)}>
              <span className={`dot dot-${rowTone(row)}`} aria-hidden="true" />
              <span>
                <span className="result-title">{row.rule.title}</span>
                <span className="result-reason">{rowReason(row)}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <div className="context-head">
        <h3>Attached context</h3>
        <button type="button" className="text-button" onClick={() => void copyContext()} disabled={context.length === 0}>
          {copied ? "Copied" : copyError ? "Copy failed" : "Copy"}
        </button>
      </div>
      {context ? (
        <pre className="context" tabIndex={0}>
          {context}
        </pre>
      ) : (
        <p className="empty-context">Turn a matching rule on to build the context.</p>
      )}
    </section>
  );
}

function toRow(rule: Rule, path: string, disabled: ReadonlySet<string>): Row {
  const attachment = classifyRule(rule, path);
  const enabled = !disabled.has(rule.id);
  return {
    rule,
    attachment,
    enabled,
    included: enabled && attachment.status === "attached",
  };
}

function summary(included: number, suppressed: number, path: string): string {
  const target = path.trim() ? ` to ${path.trim()}` : " before a path is entered";
  const attached =
    included === 1 ? `1 rule attaches${target}.` : `${included} rules attach${target}.`;
  if (suppressed === 0) return attached;
  const held =
    suppressed === 1
      ? " 1 matching rule is turned off."
      : ` ${suppressed} matching rules are turned off.`;
  return attached + held;
}

function rowTone(row: Row): "on" | "off" | "skip" | "idle" {
  if (!row.enabled && row.attachment.status === "attached") return "off";
  if (!row.enabled) return "skip";
  if (row.attachment.status === "attached") return "on";
  if (row.attachment.status === "idle") return "idle";
  return "skip";
}

function rowReason(row: Row): string {
  if (!row.enabled && row.attachment.status === "attached") {
    return `Turned off. ${row.attachment.reason}`;
  }
  if (!row.enabled) return "Turned off";
  return row.attachment.reason;
}

async function writeClipboard(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = value;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.append(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }
}
