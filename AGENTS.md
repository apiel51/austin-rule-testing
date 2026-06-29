# austin-rule-testing

## Cursor Cloud specific instructions

This repository is a placeholder/playground used for PR-check and Cursor-rule
testing. It is **not** a real application.

- There is no dependency manifest (no `package.json`, `requirements.txt`,
  `go.mod`, etc.), no source code, and nothing to build, run, or serve.
- There are no automated tests. The only CI is `.github/workflows/pr-check.yml`,
  which always passes by running `echo "All checks passed"` on `pull_request`.
- The files under `.cursor/rules/*.mdc` are example/dummy Cursor rules, not project code.

Because there is nothing to install, the environment update script is a no-op.
If real application code is added later, replace the no-op update script with the
appropriate install command (e.g. `npm install`) and document run/test/build
commands here.
