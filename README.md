# austin-rule-testing

A small React app for reading the Cursor rules in this repo and trying them against a file path.

## Run

```bash
npm install
npm run dev
```

Open the URL Vite prints. The page loads `.cursor/rules/*.mdc` and lets you:

- type a path, or pick a sample file, to see which rules apply
- turn a rule off, switch always-apply, or edit its glob for the session
- check off guidance lines and copy the rules that currently apply

Session edits stay in the browser. They do not change the rule files.

## Test

```bash
npm test
```
