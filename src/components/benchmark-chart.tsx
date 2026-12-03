'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import resultsData from '@/data/benchmark-results.json';
import { cn } from '@/lib/cn';

interface EndpointStat {
  requestsPerSecAvg?: number;
  latencyAvgMs?: number;
  latencyP99Ms?: number;
  requestsPerSecMin?: number;
  requestsPerSecMax?: number;
  cvPercent?: number;
  clientWarningRuns?: number;
  error?: string;
}

interface FrameworkResult {
  key: string;
  label: string;
  version: string | Record<string, string | undefined>;
  runtime?: string;
  endpoints?: Record<string, EndpointStat>;
  error?: string;
}

const compactLabels: Record<string, string> = {
  'codexa-deno': 'Codexa HTTP / Deno',
  'codexa-bun': 'Codexa HTTP / Bun',
  'nestjs-express-node': 'NestJS + Express / Node.js',
  'fastify-node': 'Fastify / Node.js',
  'express-node': 'Express / Node.js',
};

const compactEndpointLabels: Record<string, string> = {
  hello: 'GET /hello',
  user: 'GET /users/:id',
  deep: 'Deep routes',
  post: 'POST /users',
};

const data = resultsData as {
  generatedAt: string;
  env: { os: string; cpu: string; cores: number };
  config: { connections: number; duration: number; warmup: number; rounds?: number };
  artifact?: string;
  audit?: { clientWarningSamples: number; samples: number; totalRequests: number };
  endpoints: string[];
  endpointKeys: string[];
  results: FrameworkResult[];
};

export function BenchmarkChart({
  excludeKeys = [],
  endpointOrder = data.endpointKeys,
  onlyEndpoint,
  compact = false,
}: {
  excludeKeys?: string[];
  endpointOrder?: string[];
  onlyEndpoint?: string;
  compact?: boolean;
} = {}) {
  const results = data.results.filter((fw) => !excludeKeys.includes(fw.key));
  const endpointEntries = data.endpoints
    .map((label, idx) => {
      const key = data.endpointKeys[idx];
      return { label: compact ? (compactEndpointLabels[key] ?? label) : label, key };
    })
    .filter((e) => !onlyEndpoint || e.key === onlyEndpoint)
    .sort((a, b) => endpointOrder.indexOf(a.key) - endpointOrder.indexOf(b.key));

  const [active, setActive] = useState(0);
  const showTabs = endpointEntries.length > 1;
  const current = endpointEntries[showTabs ? active : 0];

  const rows = results
    .map((fw) => ({
      key: fw.key,
      label: compact ? (compactLabels[fw.key] ?? fw.label) : fw.label,
      value: fw.endpoints?.[current.key]?.requestsPerSecAvg ?? 0,
      latency: fw.endpoints?.[current.key]?.latencyAvgMs,
      p99: fw.endpoints?.[current.key]?.latencyP99Ms,
      min: fw.endpoints?.[current.key]?.requestsPerSecMin,
      max: fw.endpoints?.[current.key]?.requestsPerSecMax,
      cv: fw.endpoints?.[current.key]?.cvPercent,
    }))
    .sort((a, b) => b.value - a.value);
  const max = Math.max(...rows.map((r) => r.value), 1);
  const comparisons = results.flatMap((result) => endpointEntries.flatMap(({ key }) => {
    const stat = result.endpoints?.[key];
    return stat ? [stat] : [];
  }));
  const variableComparisons = comparisons.filter((endpoint) => (endpoint.cvPercent ?? 0) > 10).length;

  return (
    <div className="not-prose" data-benchmark-endpoint={current.key}>
      {!compact && variableComparisons > 0 && (
        <p className="mb-4 rounded-lg border border-fd-border bg-fd-card p-3 text-xs text-fd-muted-foreground">
          Throughput variation exceeds 10% in {variableComparisons}/{comparisons.length} comparisons.
          Inspect the range and CV. This run does not establish a stable framework ranking on this machine.
        </p>
      )}
      {!compact && data.audit && data.audit.clientWarningSamples > 0 && (
        <p className="mb-4 rounded-lg border border-fd-border bg-fd-card p-3 text-xs text-fd-muted-foreground">
          Client CPU crossed the warning threshold in {data.audit.clientWarningSamples}/{data.audit.samples} samples.
          These are local HTTP measurements. Close differences may be noise.
        </p>
      )}
      {showTabs && (
        <div className="mb-6 flex flex-wrap gap-1 rounded-lg border border-fd-border bg-fd-card p-1">
          {endpointEntries.map((e, idx) => (
            <button
              key={e.key}
              type="button"
              aria-pressed={idx === active}
              onClick={() => setActive(idx)}
              className={cn(
                'rounded-md px-3 py-1.5 font-mono text-xs transition-colors',
                idx === active
                  ? 'bg-fd-primary text-fd-primary-foreground'
                  : 'text-fd-muted-foreground hover:text-fd-foreground',
              )}
            >
              {e.label}
            </button>
          ))}
        </div>
      )}

      {!compact && (
        <p className="mb-4 text-xs text-fd-muted-foreground">
          Median completed responses per second across {data.config.rounds ?? 3} rounds.
          Each row includes the run range, median per-run p99, and throughput variation (CV).
          Rates include framework and runtime overhead.
        </p>
      )}
      <div className={cn('flex flex-col', compact ? 'gap-5' : 'gap-3')}>
        {rows.map((row) => (
          <div key={row.key} data-framework={row.key} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 sm:flex sm:items-center sm:gap-3">
            <span className="flex shrink-0 flex-wrap items-center gap-1.5 text-sm font-medium text-fd-foreground sm:w-44">
              {row.label}
            </span>
            <div className={cn('col-span-2 row-start-2 flex-1 overflow-hidden rounded bg-fd-muted', compact ? 'h-3 sm:h-5' : 'h-7')}>
              <div
                className={cn(
                  'h-full rounded transition-[width] duration-500 ease-out',
                  row.key.startsWith('codexa')
                    ? 'bg-gradient-to-r from-fd-primary to-emerald-400'
                    : 'bg-fd-muted-foreground/40',
                )}
                style={{ width: `${(row.value / max) * 100}%` }}
              />
            </div>
            <span className="col-start-2 row-start-1 w-28 shrink-0 text-right font-mono text-sm text-fd-foreground sm:w-24">
              {Math.round(row.value).toLocaleString('en-US')} req/s
              {!compact && row.p99 !== undefined && (
                <span className="block text-[11px] text-fd-muted-foreground">
                  p99 {row.p99.toFixed(1)} ms · CV {row.cv?.toFixed(1)}%
                </span>
              )}
              {!compact && row.min !== undefined && row.max !== undefined && (
                <span className="block text-[10px] text-fd-muted-foreground">
                  {Math.round(row.min).toLocaleString('en-US')}–{Math.round(row.max).toLocaleString('en-US')}
                </span>
              )}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function cleanCpuName(cpu: string) {
  return cpu.replace(/\((R|TM)\)/g, '').replace(/\s+/g, ' ').trim();
}

export function BenchmarkMeta() {
  const [open, setOpen] = useState(false);

  const items = [
    { label: 'Generated', value: new Date(data.generatedAt).toLocaleDateString('en-US', { timeZone: 'Asia/Karachi' }) },
    { label: 'CPU', value: cleanCpuName(data.env.cpu) },
    { label: 'Logical CPUs', value: String(data.env.cores) },
    { label: 'Connections', value: String(data.config.connections) },
    { label: 'Duration', value: `${data.config.duration}s per endpoint` },
    { label: 'Warmup', value: `${data.config.warmup}s (discarded)` },
    { label: 'Rounds', value: String(data.config.rounds ?? 3) },
    { label: 'Artifact', value: data.artifact ?? 'Historical published package' },
    ...data.results.map((result) => ({ label: result.label, value: [result.runtime, typeof result.version === 'string' ? result.version : Object.entries(result.version).map(([name, version]) => `${name}: ${version}`).join(', ')].filter(Boolean).join(', ') || 'Runtime baseline' })),
    ...(data.audit ? [{ label: 'Validated responses', value: data.audit.totalRequests.toLocaleString('en-US') }, { label: 'Client CPU warning samples', value: `${data.audit.clientWarningSamples}/${data.audit.samples}` }] : []),
  ];

  return (
    <div className="not-prose mt-8 border-t border-fd-border pt-4">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 text-sm font-medium text-fd-muted-foreground hover:text-fd-foreground"
      >
        <ChevronDown
          className={cn('size-4 transition-transform', open && 'rotate-180')}
        />
        Environment details
      </button>

      {open && (
        <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
          {items.map((item) => (
            <div key={item.label}>
              <dt className="text-xs uppercase tracking-wide text-fd-muted-foreground">
                {item.label}
              </dt>
              <dd className="text-fd-foreground">{item.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
