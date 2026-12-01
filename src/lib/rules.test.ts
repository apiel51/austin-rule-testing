import { describe, expect, it } from 'vitest';
import { RULES } from './loadRules';
import {
  decideRule,
  matchesGlob,
  overrideFromRule,
  parseRule,
  type RuleFile,
} from './rules';

describe('matchesGlob', () => {
  it('matches a TypeScript source file against the TypeScript rule glob', () => {
    expect(matchesGlob('**/*.{ts,tsx}', 'src/lib/add.ts')).toBe(true);
  });

  it('matches a nested TSX test against the TypeScript rule glob', () => {
    expect(matchesGlob('**/*.{ts,tsx}', 'src/lib/add.test.tsx')).toBe(true);
  });

  it('does not treat a JSX file as TypeScript', () => {
    expect(matchesGlob('**/*.{ts,tsx}', 'src/App.jsx')).toBe(false);
  });

  it('does not match markdown against the TypeScript rule glob', () => {
    expect(matchesGlob('**/*.{ts,tsx}', 'README.md')).toBe(false);
  });

  it('matches a spec file in any folder against the test rule glob', () => {
    expect(matchesGlob('**/*.{test,spec}.{ts,tsx,js,jsx}', 'src/lib/add.spec.jsx')).toBe(true);
  });

  it('matches a TSX test against the test rule glob', () => {
    expect(matchesGlob('**/*.{test,spec}.{ts,tsx,js,jsx}', 'src/lib/add.test.tsx')).toBe(true);
  });

  it('does not match a non-test TypeScript file against the test rule glob', () => {
    expect(matchesGlob('**/*.{test,spec}.{ts,tsx,js,jsx}', 'src/lib/add.ts')).toBe(false);
  });

  it('treats a single star as staying inside one path segment', () => {
    expect(matchesGlob('*.ts', 'src/add.ts')).toBe(false);
  });

  it('lets a double star match a file at the root', () => {
    expect(matchesGlob('**/*.ts', 'add.ts')).toBe(true);
  });

  it('accepts a leading dot-slash and backslashes', () => {
    expect(matchesGlob('**/*.ts', '.\\src\\add.ts')).toBe(true);
  });
});

describe('parseRule', () => {
  it('reads alwaysApply, the title, and the guidance lines', () => {
    const source: RuleFile = {
      id: 'sample',
      file: 'sample.mdc',
      raw: `---
description: Sample scope
alwaysApply: false
globs: "**/*.ts"
---

# Sample rule

- Keep the change small.
- Name the behavior.

\`\`\`ts
export function id(value: string): string {
  return value;
}
\`\`\`
`,
    };
    const rule = parseRule(source);
    expect(rule.title).toBe('Sample rule');
    expect(rule.alwaysApply).toBe(false);
    expect(rule.globs).toBe('**/*.ts');
    expect(rule.bullets).toEqual(['Keep the change small.', 'Name the behavior.']);
    expect(rule.code).toContain('export function id');
    expect(rule.codeLanguage).toBe('ts');
  });
});

describe('repo rules', () => {
  it('marks the general rule as always on', () => {
    expect(RULES.find((rule) => rule.id === 'general')?.alwaysApply).toBe(true);
  });

  it('keeps the test rule scoped to test and spec files', () => {
    expect(RULES.find((rule) => rule.id === 'tests')?.globs).toBe(
      '**/*.{test,spec}.{ts,tsx,js,jsx}',
    );
  });

  it('keeps the TypeScript rule scoped to ts and tsx files', () => {
    expect(RULES.find((rule) => rule.id === 'typescript')?.globs).toBe('**/*.{ts,tsx}');
  });
});

describe('decideRule', () => {
  it('applies an included always-on rule to a markdown path', () => {
    const general = RULES.find((rule) => rule.id === 'general');
    expect(general).toBeDefined();
    if (!general) return;
    expect(decideRule('README.md', overrideFromRule(general)).applies).toBe(true);
  });

  it('skips a rule that is excluded for the session', () => {
    const general = RULES.find((rule) => rule.id === 'general');
    expect(general).toBeDefined();
    if (!general) return;
    const decision = decideRule('README.md', { ...overrideFromRule(general), enabled: false });
    expect(decision.applies).toBe(false);
  });

  it('applies a scoped rule only when the edited glob matches', () => {
    const tests = RULES.find((rule) => rule.id === 'tests');
    expect(tests).toBeDefined();
    if (!tests) return;
    const override = { ...overrideFromRule(tests), glob: '**/*.md' };
    expect(decideRule('README.md', override).applies).toBe(true);
  });
});
