import type { Attachment, Rule } from "./types.ts";

export function matchGlob(pattern: string, filePath: string): boolean {
  const path = normalizePath(filePath);
  if (!pattern || !path) return false;
  return globToRegExp(pattern).test(path);
}

export function classifyRule(rule: Rule, filePath: string): Attachment {
  if (rule.alwaysApply) {
    return { status: "attached", reason: "Always applied" };
  }

  if (rule.globs.length === 0) {
    return {
      status: "idle",
      reason: "No glob. An agent can pull this in from its description.",
    };
  }

  const path = normalizePath(filePath);
  if (!path) {
    return { status: "idle", reason: "Enter a path to test this glob" };
  }

  const matched = rule.globs.find((pattern) => matchGlob(pattern, path));
  if (matched) {
    return { status: "attached", reason: `Matches ${matched}` };
  }

  return {
    status: "skipped",
    reason: `Outside ${rule.globs.join(", ")}`,
  };
}

export function normalizePath(filePath: string): string {
  return filePath
    .trim()
    .replace(/\\/g, "/")
    .replace(/^\.\//, "")
    .replace(/^\/+/, "");
}

function globToRegExp(pattern: string): RegExp {
  let source = "^";
  let index = 0;

  while (index < pattern.length) {
    const rest = pattern.slice(index);
    if (rest.startsWith("**/")) {
      source += "(?:.*/)?";
      index += 3;
      continue;
    }
    if (rest.startsWith("**")) {
      source += ".*";
      index += 2;
      continue;
    }

    const char = pattern[index] ?? "";
    if (char === "*") {
      source += "[^/]*";
      index += 1;
      continue;
    }
    if (char === "?") {
      source += "[^/]";
      index += 1;
      continue;
    }
    if (char === "{") {
      const end = pattern.indexOf("}", index + 1);
      if (end === -1) {
        source += "\\{";
        index += 1;
        continue;
      }
      const alternatives = pattern
        .slice(index + 1, end)
        .split(",")
        .map((part) => escapeRegex(part.trim()));
      source += `(?:${alternatives.join("|")})`;
      index = end + 1;
      continue;
    }

    source += escapeRegex(char);
    index += 1;
  }

  return new RegExp(`${source}$`);
}

function escapeRegex(value: string): string {
  return value.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&");
}
