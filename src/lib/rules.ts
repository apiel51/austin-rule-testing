export type RuleFile = {
  id: string;
  file: string;
  raw: string;
};

export type ParsedRule = {
  id: string;
  file: string;
  raw: string;
  description: string;
  alwaysApply: boolean;
  globs: string;
  title: string;
  bullets: string[];
  code: string | null;
  codeLanguage: string | null;
};

export type RuleOverride = {
  enabled: boolean;
  alwaysApply: boolean;
  glob: string;
};

export type RuleDecision = {
  applies: boolean;
  reason: string;
};

export type GlobMatch = 'match' | 'miss' | 'too-large' | 'empty';

const MAX_BRACE_DEPTH = 6;
const MAX_ALTERNATIVES = 128;

export function parseRule(source: RuleFile): ParsedRule {
  const { frontmatter, body } = splitFrontmatter(source.raw);
  const description = frontmatter.description ?? '';
  const alwaysApply = frontmatter.alwaysApply === 'true';
  const globs = stripQuotes(frontmatter.globs ?? '');
  const title = readTitle(body) ?? source.id;
  const { bullets, code, codeLanguage } = readBody(body);
  return {
    id: source.id,
    file: source.file,
    raw: source.raw.trimEnd(),
    description,
    alwaysApply,
    globs,
    title,
    bullets,
    code,
    codeLanguage,
  };
}

export function overrideFromRule(rule: ParsedRule): RuleOverride {
  return {
    enabled: true,
    alwaysApply: rule.alwaysApply,
    glob: rule.globs,
  };
}

export function isEdited(rule: ParsedRule, override: RuleOverride): boolean {
  return (
    !override.enabled ||
    override.alwaysApply !== rule.alwaysApply ||
    override.glob !== rule.globs
  );
}

export function decideRule(filePath: string, override: RuleOverride): RuleDecision {
  if (!override.enabled) {
    return { applies: false, reason: 'Excluded for this session.' };
  }
  if (override.alwaysApply) {
    return {
      applies: true,
      reason: 'Always apply is on, so this rule fires for every path.',
    };
  }
  const pattern = override.glob.trim();
  if (!pattern) {
    return { applies: false, reason: 'No glob is set, so the path cannot match.' };
  }
  if (!normalizePath(filePath)) {
    return { applies: false, reason: 'Enter a file path to test this glob.' };
  }
  const result = matchGlob(pattern, filePath);
  if (result === 'too-large') {
    return { applies: false, reason: 'That glob expands into too many patterns to test.' };
  }
  if (result === 'match') {
    return { applies: true, reason: `Matches ${pattern}.` };
  }
  return { applies: false, reason: `Does not match ${pattern}.` };
}

export function normalizePath(filePath: string): string {
  return filePath.trim().replace(/\\/g, '/').replace(/^\.\//, '').replace(/^\/+/, '');
}

export function matchGlob(pattern: string, filePath: string): GlobMatch {
  const trimmed = pattern.trim();
  if (!trimmed) return 'empty';
  const normalized = normalizePath(filePath);
  if (!normalized) return 'miss';
  const alternatives = expandBraces(trimmed);
  if (alternatives === null) return 'too-large';
  const matched = alternatives.some((alternative) => globToRegExp(alternative).test(normalized));
  return matched ? 'match' : 'miss';
}

export function matchesGlob(pattern: string, filePath: string): boolean {
  return matchGlob(pattern, filePath) === 'match';
}

function splitFrontmatter(raw: string): { frontmatter: Record<string, string>; body: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw);
  if (!match) return { frontmatter: {}, body: raw };
  const frontmatter: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const colon = trimmed.indexOf(':');
    if (colon === -1) continue;
    frontmatter[trimmed.slice(0, colon).trim()] = trimmed.slice(colon + 1).trim();
  }
  return { frontmatter, body: match[2] };
}

function stripQuotes(value: string): string {
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }
  return value;
}

function readTitle(body: string): string | null {
  for (const line of body.split(/\r?\n/)) {
    const match = /^#\s+(.+)$/.exec(line.trim());
    if (match) return match[1].trim();
  }
  return null;
}

function readBody(body: string): {
  bullets: string[];
  code: string | null;
  codeLanguage: string | null;
} {
  const bullets: string[] = [];
  let code: string | null = null;
  let codeLanguage: string | null = null;
  let inCode = false;
  const codeLines: string[] = [];
  for (const line of body.split(/\r?\n/)) {
    if (line.startsWith('```')) {
      if (!inCode) {
        inCode = true;
        codeLanguage = line.slice(3).trim() || null;
        codeLines.length = 0;
      } else {
        inCode = false;
        if (code === null) code = codeLines.join('\n');
      }
      continue;
    }
    if (inCode) {
      codeLines.push(line);
      continue;
    }
    const bullet = /^-\s+(.+)$/.exec(line);
    if (bullet) bullets.push(bullet[1].trim());
  }
  return { bullets, code, codeLanguage };
}

function expandBraces(pattern: string, depth = 0): string[] | null {
  if (depth > MAX_BRACE_DEPTH) return null;
  const match = /\{([^{}]+)\}/.exec(pattern);
  if (!match) return [pattern];
  const options = match[1]
    .split(',')
    .map((option) => option.trim())
    .filter((option) => option.length > 0);
  if (options.length === 0) return [pattern];
  const prefix = pattern.slice(0, match.index);
  const suffix = pattern.slice(match.index + match[0].length);
  const expanded: string[] = [];
  for (const option of options) {
    const next = expandBraces(prefix + option + suffix, depth + 1);
    if (next === null) return null;
    expanded.push(...next);
    if (expanded.length > MAX_ALTERNATIVES) return null;
  }
  return expanded;
}

function globToRegExp(glob: string): RegExp {
  let source = '^';
  for (let index = 0; index < glob.length; index += 1) {
    const char = glob[index];
    if (char === '*') {
      if (glob[index + 1] === '*') {
        index += 1;
        if (glob[index + 1] === '/') {
          index += 1;
          source += '(?:.*/)?';
        } else {
          source += '.*';
        }
      } else {
        source += '[^/]*';
      }
      continue;
    }
    if (char === '?') {
      source += '[^/]';
      continue;
    }
    source += escapeRegExp(char);
  }
  return new RegExp(`${source}$`);
}

function escapeRegExp(char: string): string {
  return /[\\^$+?.()|[\]{}]/.test(char) ? `\\${char}` : char;
}
