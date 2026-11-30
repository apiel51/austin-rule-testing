import type { ReactElement } from "react";
import { parseBlocks } from "../rules/parse.ts";
import type { Attachment, Rule } from "../rules/types.ts";
import { RuleBody } from "./RuleBody.tsx";

type RuleCardProps = {
  rule: Rule;
  enabled: boolean;
  attachment: Attachment;
  current: boolean;
  onToggle: (id: string) => void;
};

export function RuleCard({
  rule,
  enabled,
  attachment,
  current,
  onToggle,
}: RuleCardProps): ReactElement {
  const blocks = parseBlocks(rule.body);
  const visible = blocks[0]?.type === "heading" ? blocks.slice(1) : blocks;
  const badge = scopeBadge(rule);
  const status = cardStatus(enabled, attachment);

  return (
    <article
      id={`rule-${rule.id}`}
      tabIndex={-1}
      className={cardClass(enabled, current, attachment.status)}
      aria-labelledby={`rule-title-${rule.id}`}
    >
      <div className="rule-top">
        <div className="rule-identity">
          <div className="badge-row">
            <span className={`badge badge-${badge.tone}`}>{badge.label}</span>
            <span className="file-path">{rule.file}</span>
          </div>
          <h3 id={`rule-title-${rule.id}`}>{rule.title}</h3>
          {rule.description ? <p className="description">{rule.description}</p> : null}
          {rule.globs.length > 0 ? (
            <ul className="glob-list">
              {rule.globs.map((glob) => (
                <li key={glob}>
                  <code>{glob}</code>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <button
          type="button"
          className="switch"
          role="switch"
          aria-checked={enabled}
          aria-label={`${enabled ? "Turn off" : "Turn on"} ${rule.title}`}
          onClick={() => onToggle(rule.id)}
        >
          <span className="switch-label">{enabled ? "On" : "Off"}</span>
        </button>
      </div>
      <RuleBody blocks={visible} />
      <p className={`attachment attachment-${enabled ? attachment.status : "off"}`}>{status}</p>
    </article>
  );
}

function scopeBadge(rule: Rule): { label: string; tone: "always" | "glob" | "request" } {
  if (rule.alwaysApply) return { label: "Always on", tone: "always" };
  if (rule.globs.length > 0) return { label: "File glob", tone: "glob" };
  return { label: "On request", tone: "request" };
}

function cardStatus(enabled: boolean, attachment: Attachment): string {
  if (enabled) return attachment.reason;
  if (attachment.status === "attached") return `Turned off. ${attachment.reason}`;
  return "Turned off";
}

function cardClass(enabled: boolean, current: boolean, status: Attachment["status"]): string {
  const names = ["rule-card", `is-${status}`];
  if (!enabled) names.push("is-off");
  if (current) names.push("is-current");
  return names.join(" ");
}
