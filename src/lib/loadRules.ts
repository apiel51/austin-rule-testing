import generalRaw from '../../.cursor/rules/dummy-general.mdc?raw';
import testsRaw from '../../.cursor/rules/dummy-tests.mdc?raw';
import typescriptRaw from '../../.cursor/rules/dummy-typescript.mdc?raw';
import { parseRule, type ParsedRule, type RuleFile } from './rules';

const sources: RuleFile[] = [
  {
    id: 'general',
    file: '.cursor/rules/dummy-general.mdc',
    raw: generalRaw,
  },
  {
    id: 'tests',
    file: '.cursor/rules/dummy-tests.mdc',
    raw: testsRaw,
  },
  {
    id: 'typescript',
    file: '.cursor/rules/dummy-typescript.mdc',
    raw: typescriptRaw,
  },
];

export function loadRules(): ParsedRule[] {
  return sources.map((source) => parseRule(source));
}

export const RULES: ParsedRule[] = loadRules();
