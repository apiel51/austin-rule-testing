import type { Block, Rule } from "./types.ts";

export function parseRuleFile(file: string, raw: string): Rule {
  const { frontmatter, body } = splitFrontmatter(raw);
  const description = frontmatter.description ?? "";
  const globs = parseGlobs(frontmatter.globs);
  const alwaysApply = frontmatter.alwaysApply === "true";
  const trimmedBody = body.trim();
  const title = headingTitle(trimmedBody) ?? filenameTitle(file);
  const id = file.replace(/^.*\//, "").replace(/\.mdc$/, "");
  return { id, file, description, globs, alwaysApply, title, body: trimmedBody };
}

export function parseBlocks(markdown: string): Block[] {
  const lines = markdown.replace(/^\uFEFF/, "").split(/\r?\n/);
  const blocks: Block[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index] ?? "";
    if (line.trim() === "") {
      index += 1;
      continue;
    }

    const fence = /^```([\w-]*)\s*$/.exec(line);
    if (fence) {
      const language = fence[1] ?? "";
      const code: string[] = [];
      index += 1;
      while (index < lines.length && !lines[index]?.startsWith("```")) {
        code.push(lines[index] ?? "");
        index += 1;
      }
      if (index < lines.length) index += 1;
      blocks.push({ type: "code", language, code: code.join("\n") });
      continue;
    }

    const heading = /^(#{1,6})\s+(.*)$/.exec(line);
    if (heading) {
      blocks.push({
        type: "heading",
        level: heading[1]?.length ?? 1,
        text: heading[2] ?? "",
      });
      index += 1;
      continue;
    }

    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^\s*[-*]\s+/.test(lines[index] ?? "")) {
        items.push((lines[index] ?? "").replace(/^\s*[-*]\s+/, ""));
        index += 1;
      }
      blocks.push({ type: "list", items });
      continue;
    }

    const paragraph: string[] = [];
    while (index < lines.length && isParagraphLine(lines[index] ?? "")) {
      paragraph.push(lines[index] ?? "");
      index += 1;
    }
    blocks.push({ type: "paragraph", text: paragraph.join(" ") });
  }

  return blocks;
}

function splitFrontmatter(raw: string): {
  frontmatter: Record<string, string>;
  body: string;
} {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(
    raw.replace(/^\uFEFF/, ""),
  );
  if (!match) {
    return { frontmatter: {}, body: raw };
  }
  return {
    frontmatter: parseFrontmatter(match[1] ?? ""),
    body: match[2] ?? "",
  };
}

function parseFrontmatter(block: string): Record<string, string> {
  const values: Record<string, string> = {};
  const lines = block.split(/\r?\n/);
  let index = 0;

  while (index < lines.length) {
    const line = lines[index] ?? "";
    const field = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (!field) {
      index += 1;
      continue;
    }
    const key = field[1] ?? "";
    const inline = unquote(field[2] ?? "");
    const nested: string[] = [];
    index += 1;
    while (index < lines.length && /^\s+-\s+/.test(lines[index] ?? "")) {
      nested.push(unquote((lines[index] ?? "").replace(/^\s+-\s+/, "")));
      index += 1;
    }
    values[key] = nested.length > 0 ? nested.join("\n") : inline;
  }

  return values;
}

function parseGlobs(value: string | undefined): string[] {
  if (!value) return [];
  return value
    .split(/\r?\n/)
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0);
}

function headingTitle(body: string): string | undefined {
  const match = /^#{1,6}\s+(.+)$/m.exec(body);
  const title = match?.[1]?.trim();
  return title ? title : undefined;
}

function filenameTitle(file: string): string {
  const base = file.replace(/^.*\//, "").replace(/\.mdc$/, "");
  return base.replace(/[-_]+/g, " ");
}

function unquote(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function isParagraphLine(line: string): boolean {
  if (line.trim() === "") return false;
  if (line.startsWith("```")) return false;
  if (/^(#{1,6})\s+/.test(line)) return false;
  if (/^\s*[-*]\s+/.test(line)) return false;
  return true;
}
