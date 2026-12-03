'use client';

import { useEffect, useRef, useState } from 'react';

export function Mermaid({ chart }: { chart: string }) {
  const container = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const target = container.current;
    if (!target) return;

    void (async () => {
      try {
        const { default: mermaid } = await import('mermaid');
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: 'neutral',
          flowchart: { nodeSpacing: 24, rankSpacing: 28, curve: 'linear', useMaxWidth: true },
        });
        const id = `codexa-diagram-${crypto.randomUUID()}`;
        const { svg } = await mermaid.render(id, chart);
        if (!cancelled) target.innerHTML = svg;
      } catch {
        if (!cancelled) setError(true);
      }
    })();

    return () => { cancelled = true; };
  }, [chart]);

  if (error) return <pre className="overflow-x-auto text-sm">{chart}</pre>;

  return (
    <div className="my-6">
      <div className="overflow-x-auto rounded-lg border border-fd-border bg-white p-4 text-black">
        <div
          ref={container}
          role="img"
          aria-label="Codexa HTTP uses JetRouter to match requests before version selection, middleware, and handlers."
          className="mx-auto min-w-[44rem] [&_svg]:mx-auto [&_svg]:h-auto [&_svg]:max-w-full"
        >
          <pre className="text-sm">{chart}</pre>
        </div>
      </div>
      <p className="mt-2 text-xs text-fd-muted-foreground lg:hidden">Scroll horizontally on smaller screens to read the diagram.</p>
    </div>
  );
}
