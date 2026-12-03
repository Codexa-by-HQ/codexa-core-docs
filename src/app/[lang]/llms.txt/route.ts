import { source } from '@/lib/source';
import { appName } from '@/lib/shared';

export const revalidate = false;

export async function GET(_req: Request, { params }: RouteContext<'/[lang]/llms.txt'>) {
  const { lang } = await params;
  const pages = source.getPages(lang);

  const lines = pages.map(
    (page) => `- [${page.data.title}](${page.url}): ${page.data.description ?? ''}`,
  );

  return new Response(`# ${appName}\n\n${lines.join('\n')}`, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': 'noindex, follow' } });
}
