import type { JSX } from 'react';

export const PATH_PRESETS: { path: string; label: string }[] = [
  { path: 'src/lib/add.ts', label: 'TypeScript file' },
  { path: 'src/lib/add.test.tsx', label: 'TSX test' },
  { path: 'src/lib/add.test.js', label: 'JS test' },
  { path: 'src/App.jsx', label: 'JSX component' },
  { path: 'README.md', label: 'Markdown' },
];

type PathSandboxProps = {
  filePath: string;
  onFilePath: (path: string) => void;
};

export function PathSandbox({ filePath, onFilePath }: PathSandboxProps): JSX.Element {
  return (
    <section className="sandbox" aria-labelledby="sandbox-title">
      <div className="sandbox-copy">
        <h2 id="sandbox-title">Try a file</h2>
        <p>Scoped rules compare this path with their glob. Always-on rules ignore it.</p>
      </div>
      <label className="field" htmlFor="file-path">
        <span>File path</span>
        <input
          id="file-path"
          type="text"
          value={filePath}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          placeholder="src/lib/add.ts"
          onChange={(event) => onFilePath(event.target.value)}
        />
      </label>
      <div className="presets" role="group" aria-label="Sample paths">
        {PATH_PRESETS.map((preset) => {
          const selected = filePath === preset.path;
          return (
            <button
              key={preset.path}
              type="button"
              className={selected ? 'chip selected' : 'chip'}
              aria-pressed={selected}
              onClick={() => onFilePath(preset.path)}
            >
              <span>{preset.label}</span>
              <code>{preset.path}</code>
            </button>
          );
        })}
      </div>
    </section>
  );
}
