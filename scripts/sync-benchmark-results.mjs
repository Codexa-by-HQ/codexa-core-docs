import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const snapshot = path.join(root, 'benchmarks/results/results.json');
const latestFile = path.resolve(root, '../benchmarks/results/latest-http.json');
const latest = fs.existsSync(latestFile) ? JSON.parse(fs.readFileSync(latestFile, 'utf8')) : undefined;
const source = latest?.results ?? snapshot;
const current = JSON.parse(fs.readFileSync(source, 'utf8'));
if (!current.audit?.passed || !current.audit.sourceUnchanged || current.config.rounds < 3 || current.artifact !== 'Published jsr:@codexa/http@2.2.0') {
  throw new Error('A complete audited benchmark of the released HTTP package is required. Historical Core data cannot replace it.');
}
const requiredTargets = ['codexa-deno', 'codexa-bun', 'nestjs-express-node', 'fastify-node', 'express-node'];
if (current.results.length !== requiredTargets.length || !requiredTargets.every((key) => current.results.some((result) => result.key === key))) {
  throw new Error('The current benchmark target set is incomplete.');
}
if (!current.provenance.registries.npmCompatibility?.artifact?.equivalentAfterImportRewriting || current.audit.samples !== requiredTargets.length * current.config.rounds * current.endpointKeys.length) {
  throw new Error('Published-package equivalence and complete samples for all runtime combinations are required.');
}
for (const result of current.results) {
  for (const key of current.endpointKeys) {
    const endpoint = result.endpoints?.[key];
    if (!endpoint || endpoint.samples?.length !== current.config.rounds || endpoint.samples.some((sample) => !sample.valid)) {
      throw new Error(`Incomplete or invalid benchmark samples: ${result.key}/${key}`);
    }
  }
}
if (latest && fs.existsSync(snapshot)) {
  const previous = JSON.parse(fs.readFileSync(snapshot, 'utf8'));
  if (previous.generatedAt !== current.generatedAt) {
    const history = path.join(root, 'benchmarks/results/history', previous.generatedAt.replace(/[:.]/g, '-'));
    fs.mkdirSync(history, { recursive: true });
    const historyJson = path.join(history, 'results.json');
    if (!fs.existsSync(historyJson)) fs.copyFileSync(snapshot, historyJson);
    const previousReport = path.join(root, 'benchmarks/results/results.md');
    if (fs.existsSync(previousReport) && !fs.existsSync(path.join(history, 'results.md'))) fs.copyFileSync(previousReport, path.join(history, 'results.md'));
  }
}
const serialized = `${JSON.stringify(current, null, 2)}\n`;
for (const relative of ['src/data/benchmark-results.json', 'public/benchmarks/results.json', 'benchmarks/results/results.json']) {
  const destination = path.join(root, relative);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, serialized);
}
const reportSource = latest?.report ?? path.join(root, 'benchmarks/results/results.md');
const report = fs.readFileSync(reportSource, 'utf8');
for (const relative of ['public/benchmarks/results.md', 'benchmarks/results/results.md']) fs.writeFileSync(path.join(root, relative), report);
console.log(`Synced ${current.results.length} targets from the audited HTTP release benchmark.`);
