// Clear Paper Icons: a light-only VS Code file icon theme built from tokens.
// Every file icon is a solid colour badge with a bold white label, so the type
// is readable by shape and text, never by colour alone.
import type { Tokens } from './tokens.ts';

export type IconColor = 'blue' | 'plum' | 'green' | 'red' | 'olive' | 'teal' | 'neutral';
export const ICON_COLORS: readonly IconColor[] = ['blue', 'plum', 'green', 'red', 'olive', 'teal', 'neutral'];

export function iconHex(t: Tokens): Record<IconColor, string> {
  const c = t.color;
  return {
    blue: c['link-hover'], plum: t.syntax.keyword, green: c.success, red: c.destructive,
    olive: c.warning, teal: t.syntax.type, neutral: c['muted-foreground'],
  };
}

interface FileIcon { id: string; color: IconColor; label: string; ext?: string[]; names?: string[]; langs?: string[] }
interface FolderIcon { id: string; color: IconColor; names: string[] }

export const FILE_ICONS: FileIcon[] = [
  { id: 'typescript', color: 'blue', label: 'TS', ext: ['ts', 'mts', 'cts'], langs: ['typescript'] },
  { id: 'tsx', color: 'blue', label: 'TSX', ext: ['tsx'], langs: ['typescriptreact'] },
  { id: 'javascript', color: 'olive', label: 'JS', ext: ['js', 'mjs', 'cjs'], langs: ['javascript'] },
  { id: 'jsx', color: 'olive', label: 'JSX', ext: ['jsx'], langs: ['javascriptreact'] },
  { id: 'test', color: 'green', label: 'TST', ext: ['test.ts', 'spec.ts', 'test.js', 'spec.js', 'test.tsx', 'spec.tsx'] },
  { id: 'json', color: 'olive', label: '{}', ext: ['json', 'jsonc', 'json5'], langs: ['json', 'jsonc'] },
  { id: 'markdown', color: 'neutral', label: 'MD', ext: ['md', 'mdx'], langs: ['markdown'] },
  { id: 'html', color: 'red', label: '<>', ext: ['html', 'htm'], langs: ['html'] },
  { id: 'css', color: 'plum', label: '#', ext: ['css', 'scss', 'sass', 'less'], langs: ['css', 'scss', 'less'] },
  { id: 'python', color: 'teal', label: 'PY', ext: ['py', 'pyi'], langs: ['python'] },
  { id: 'notebook', color: 'olive', label: 'NB', ext: ['ipynb'] },
  { id: 'go', color: 'teal', label: 'GO', ext: ['go'], langs: ['go'] },
  { id: 'rust', color: 'red', label: 'RS', ext: ['rs'], langs: ['rust'] },
  { id: 'java', color: 'red', label: 'JV', ext: ['java'], langs: ['java'] },
  { id: 'kotlin', color: 'plum', label: 'KT', ext: ['kt', 'kts'], langs: ['kotlin'] },
  { id: 'swift', color: 'red', label: 'SW', ext: ['swift'], langs: ['swift'] },
  { id: 'c', color: 'blue', label: 'C', ext: ['c', 'h'], langs: ['c'] },
  { id: 'cpp', color: 'blue', label: 'C+', ext: ['cpp', 'cc', 'cxx', 'hpp'], langs: ['cpp'] },
  { id: 'csharp', color: 'plum', label: 'C#', ext: ['cs'], langs: ['csharp'] },
  { id: 'php', color: 'plum', label: 'PHP', ext: ['php'], langs: ['php'] },
  { id: 'ruby', color: 'red', label: 'RB', ext: ['rb'], langs: ['ruby'] },
  { id: 'dart', color: 'teal', label: 'DRT', ext: ['dart'], langs: ['dart'] },
  { id: 'lua', color: 'blue', label: 'LUA', ext: ['lua'], langs: ['lua'] },
  { id: 'shell', color: 'green', label: '$', ext: ['sh', 'bash', 'zsh'], langs: ['shellscript'] },
  { id: 'powershell', color: 'blue', label: 'PS', ext: ['ps1', 'psm1', 'psd1'], langs: ['powershell'] },
  { id: 'yaml', color: 'olive', label: 'YML', ext: ['yml', 'yaml'], langs: ['yaml'] },
  { id: 'toml', color: 'olive', label: 'TML', ext: ['toml'] },
  { id: 'xml', color: 'olive', label: 'XML', ext: ['xml', 'plist', 'itermcolors'], langs: ['xml'] },
  { id: 'sql', color: 'teal', label: 'SQL', ext: ['sql'], langs: ['sql'] },
  { id: 'csv', color: 'teal', label: 'CSV', ext: ['csv', 'tsv'] },
  { id: 'vue', color: 'green', label: 'VUE', ext: ['vue'], langs: ['vue'] },
  { id: 'svelte', color: 'red', label: 'SV', ext: ['svelte'], langs: ['svelte'] },
  { id: 'astro', color: 'plum', label: 'AST', ext: ['astro'], langs: ['astro'] },
  { id: 'svg', color: 'olive', label: 'SVG', ext: ['svg'] },
  { id: 'image', color: 'green', label: 'IMG', ext: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'ico', 'avif', 'bmp'] },
  { id: 'pdf', color: 'red', label: 'PDF', ext: ['pdf'] },
  { id: 'archive', color: 'neutral', label: 'ZIP', ext: ['zip', 'gz', 'tar', 'tgz', '7z', 'vsix'] },
  { id: 'text', color: 'neutral', label: 'TXT', ext: ['txt'], langs: ['plaintext'] },
  { id: 'log', color: 'neutral', label: 'LOG', ext: ['log'], langs: ['log'] },
  { id: 'lock', color: 'neutral', label: 'LCK', ext: ['lock'], names: ['package-lock.json', 'pnpm-lock.yaml', 'yarn.lock', 'bun.lockb', 'Cargo.lock'] },
  { id: 'env', color: 'green', label: 'ENV', ext: ['env'], names: ['.env', '.env.local', '.env.example'] },
  { id: 'git', color: 'red', label: 'GIT', names: ['.gitignore', '.gitattributes', '.gitmodules', '.gitkeep'] },
  { id: 'docker', color: 'blue', label: 'DKR', ext: ['dockerfile'], names: ['Dockerfile', 'docker-compose.yml', 'compose.yaml', '.dockerignore'], langs: ['dockerfile'] },
  { id: 'npm', color: 'red', label: 'NPM', names: ['package.json', '.npmrc'] },
  { id: 'tsconfig', color: 'blue', label: 'TSC', names: ['tsconfig.json', 'jsconfig.json'] },
  { id: 'readme', color: 'blue', label: 'i', names: ['README.md', 'readme.md', 'README'] },
  { id: 'license', color: 'neutral', label: '©', names: ['LICENSE', 'LICENSE.md', 'LICENSE.txt', 'COPYING'] },
  { id: 'agents', color: 'plum', label: 'AI', names: ['AGENTS.md', 'CLAUDE.md'] },
  { id: 'changelog', color: 'neutral', label: 'CHG', names: ['CHANGELOG.md'] },
  { id: 'config', color: 'neutral', label: 'CFG', ext: ['ini', 'conf', 'cfg'], names: ['.editorconfig', '.prettierrc', 'biome.json', '.stylelintrc.json', 'eslint.config.js'] },
];

export const FOLDER_ICONS: FolderIcon[] = [
  { id: 'src', color: 'blue', names: ['src', 'lib', 'app', 'source'] },
  { id: 'tests', color: 'green', names: ['test', 'tests', '__tests__', 'spec', 'e2e'] },
  { id: 'docs', color: 'plum', names: ['docs', 'doc', 'okf'] },
  { id: 'scripts', color: 'olive', names: ['scripts', 'bin', 'tools'] },
  { id: 'config', color: 'teal', names: ['.github', '.vscode', '.claude', '.githooks', 'config'] },
  { id: 'assets', color: 'green', names: ['assets', 'images', 'img', 'public', 'static', 'icons'] },
  { id: 'build', color: 'red', names: ['dist', 'build', 'out', 'node_modules', '.cache'] },
  { id: 'repos', color: 'blue', names: ['repos', 'packages', 'apps'] },
];

const FONT = `'Atkinson Hyperlegible Next', 'Atkinson Hyperlegible', Verdana, Arial, sans-serif`;
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function fileSvg(label: string, fill: string): string {
  const size = label.length <= 1 ? 15 : label.length === 2 ? 11.5 : 8.5;
  const y = label.length <= 1 ? 17.5 : label.length === 2 ? 16.2 : 15.2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect x="1" y="1" width="22" height="22" rx="4" fill="${fill}"/>`
    + `<text x="12" y="${y}" text-anchor="middle" font-family="${FONT}" font-weight="700" font-size="${size}" fill="#FFFFFF">${esc(label)}</text></svg>\n`;
}

// Plain page with a folded corner: the default when no other icon matches.
export function pageSvg(fill: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M5 2h9l6 6v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z" fill="none" stroke="${fill}" stroke-width="2.5" stroke-linejoin="round"/><path d="M14 2v6h6" fill="none" stroke="${fill}" stroke-width="2.5" stroke-linejoin="round"/></svg>\n`;
}

// Closed folders are solid; open folders are a thick outline, so the state shows by shape.
export function folderSvg(fill: string, open: boolean): string {
  const d = 'M2.5 6.5a2 2 0 0 1 2-2h5l2.2 2.2h7.8a2 2 0 0 1 2 2v9.8a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2z';
  return open
    ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${d}" fill="none" stroke="${fill}" stroke-width="2.5" stroke-linejoin="round"/><path d="M2.5 10.5h19" stroke="${fill}" stroke-width="2.5"/></svg>\n`
    : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${d}" fill="${fill}"/></svg>\n`;
}

export function iconTheme(t: Tokens, mono: boolean): { theme: object; svgs: Record<string, string> } {
  const hex = iconHex(t);
  const pick = (k: IconColor) => (mono ? hex.neutral : hex[k]);
  const dir = mono ? 'icons/mono' : 'icons';
  const svgs: Record<string, string> = {};
  const defs: Record<string, { iconPath: string }> = {};
  const add = (id: string, svg: string) => { svgs[`vscode-extension/${dir}/${id}.svg`] = svg; defs[id] = { iconPath: `../${dir}/${id}.svg` }; };

  add('file', pageSvg(hex.neutral));
  add('folder', folderSvg(hex.neutral, false));
  add('folder-open', folderSvg(hex.neutral, true));
  const fileExtensions: Record<string, string> = {};
  const fileNames: Record<string, string> = {};
  const languageIds: Record<string, string> = {};
  for (const f of FILE_ICONS) {
    add(f.id, fileSvg(f.label, pick(f.color)));
    for (const e of f.ext ?? []) fileExtensions[e] = f.id;
    for (const n of f.names ?? []) fileNames[n] = f.id;
    for (const l of f.langs ?? []) languageIds[l] = f.id;
  }
  const folderNames: Record<string, string> = {};
  const folderNamesExpanded: Record<string, string> = {};
  for (const f of FOLDER_ICONS) {
    add(`folder-${f.id}`, folderSvg(pick(f.color), false));
    add(`folder-${f.id}-open`, folderSvg(pick(f.color), true));
    for (const n of f.names) { folderNames[n] = `folder-${f.id}`; folderNamesExpanded[n] = `folder-${f.id}-open`; }
  }
  const theme = {
    hidesExplorerArrows: false,
    iconDefinitions: defs,
    file: 'file', folder: 'folder', folderExpanded: 'folder-open',
    rootFolder: 'folder', rootFolderExpanded: 'folder-open',
    fileExtensions, fileNames, languageIds, folderNames, folderNamesExpanded,
  };
  return { theme, svgs };
}
