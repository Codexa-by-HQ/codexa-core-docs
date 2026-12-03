import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import GithubSlugger from 'github-slugger';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const content = path.join(root, 'content/docs/en');
function files(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? files(path.join(directory, entry.name)) : [path.join(directory, entry.name)],
  );
}
const pages = new Map();
const errors = [];
for (const file of files(content).filter((name) => name.endsWith('.mdx'))) {
  const source = fs.readFileSync(file, 'utf8');
  const route = `/docs/${path.relative(content, file).replaceAll(path.sep, '/').replace(/(?:\/)?index\.mdx$|\.mdx$/g, '')}`;
  const body = source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
  const prose = body.replace(/```[\s\S]*?```/g, '');
  const slugger = new GithubSlugger();
  const headings = new Set([...prose.matchAll(/^#{1,6}\s+(.+)$/gm)].map((match) => slugger.slug(match[1].replaceAll('`', '').trim())));
  pages.set(route.replace(/\/$/, ''), { file, source, headings });
  if (!/^---\r?\ntitle:\s*.+\r?\ndescription:\s*.+/m.test(source)) errors.push(`${file}: missing title or description`);
  if (/—|&mdash;/.test(prose)) errors.push(`${file}: em dash in prose`);
  if (/^\s*(?:[-*_]\s*){3,}$/m.test(prose)) errors.push(`${file}: decorative horizontal separator`);
  const sentences = prose.replace(/`[^`]*`/g, '').replace(/&[a-zA-Z]+;/g, '').split('\n');
  let importing = false;
  for (const line of sentences) {
    if (/^import\b/.test(line)) importing = true;
    if (!importing && line.includes(';')) errors.push(`${file}: semicolon in prose: ${line.trim()}`);
    if (importing && line.includes(';')) importing = false;
  }
  for (const block of source.matchAll(/```json[^\n]*\n([\s\S]*?)```/g)) {
    try { JSON.parse(block[1]); } catch (error) { errors.push(`${file}: invalid JSON example: ${error.message}`); }
  }
  for (const block of source.matchAll(/```(?:ts|tsx|js|json)[^\n]*\n([\s\S]*?)```/g)) {
    if (/@codexa\/core\/(?:http|bus|openapi|sdk|cli)/.test(block[1])) errors.push(`${file}: obsolete package import in example`);
  }
}
for (const { file, source } of pages.values()) {
  for (const match of source.matchAll(/(?:\]\(|href=["'])(\/docs[^\s)"']*)/g)) {
    const url = new URL(match[1], 'https://docs.local');
    const target = pages.get(url.pathname.replace(/\/$/, ''));
    if (!target) errors.push(`${file}: missing page ${match[1]}`);
    else if (url.hash && !target.headings.has(decodeURIComponent(url.hash.slice(1)))) errors.push(`${file}: missing heading ${match[1]}`);
  }
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else console.log(`Checked ${pages.size} pages: links, headings, JSON examples, package imports, and prose punctuation passed.`);
