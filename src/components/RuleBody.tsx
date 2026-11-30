import type { ReactElement, ReactNode } from "react";
import type { Block } from "../rules/types.ts";

export function RuleBody({ blocks }: { blocks: readonly Block[] }): ReactElement {
  return (
    <div className="rule-body">
      {blocks.map((block, index) => renderBlock(block, index))}
    </div>
  );
}

function renderBlock(block: Block, index: number): ReactElement {
  switch (block.type) {
    case "heading":
      return (
        <p key={index} className="rule-subhead">
          <RichText text={block.text} />
        </p>
      );
    case "paragraph":
      return (
        <p key={index}>
          <RichText text={block.text} />
        </p>
      );
    case "list":
      return (
        <ul key={index}>
          {block.items.map((item, itemIndex) => (
            <li key={`${itemIndex}-${item}`}>
              <RichText text={item} />
            </li>
          ))}
        </ul>
      );
    case "code":
      return (
        <pre key={index} className="code-block">
          {block.language ? <span className="code-lang">{block.language}</span> : null}
          <code>{block.code}</code>
        </pre>
      );
  }
}

function RichText({ text }: { text: string }): ReactElement {
  const parts = text.split(/(`[^`]+`)/g).filter((part) => part.length > 0);
  return (
    <>
      {parts.map((part, index) => renderInline(part, index))}
    </>
  );
}

function renderInline(part: string, index: number): ReactNode {
  const isCode = part.startsWith("`") && part.endsWith("`") && part.length >= 2;
  if (!isCode) return <span key={index}>{part}</span>;
  return <code key={index}>{part.slice(1, -1)}</code>;
}
