import { loader } from 'fumadocs-core/source';
import { lucideIconsPlugin } from 'fumadocs-core/source/lucide-icons';
import { coreDocSections, docsContentRoute, docsImageRoute, docsRoute } from './shared';
import { i18n } from './i18n';
import { defineDocs } from 'fumadocs-mdx/macro';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';

const docs = defineDocs({ 
  dir: 'content/docs',
  docs: {
    schema: pageSchema,
    postprocess: {
      includeProcessedMarkdown: true,
    },
  },
  meta: {
    schema: metaSchema,
  },
});

// See https://fumadocs.dev/docs/headless/source-api for more info
export const source = loader({
  baseUrl: docsRoute,
  source: docs.toFumadocsSource(),
  plugins: [lucideIconsPlugin(), {
    name: 'codexa:package-navigation',
    transformPageTree: {
      file(node) {
        const storageLabels: Record<string, string> = {
          '/docs/storage/overview': 'Overview',
          '/docs/storage/registry': 'Registry',
          '/docs/storage/providers-reference': 'Providers',
        };
        const name = storageLabels[node.url];
        return name ? { ...node, name } : node;
      },
      root(tree) {
        const coreIndex = tree.children.find((node) => node.type === 'page' && node.url.endsWith('/docs/core'));
        if (coreIndex?.type !== 'page') return tree;
        const sectionOf = (node: (typeof tree.children)[number]) => node.type === 'folder'
          ? node.$ref?.folder.split('/').at(-1)
          : node.type === 'page' ? node.url.split('/').at(-1) : undefined;
        const coreChildren = coreDocSections.flatMap((section) => tree.children.filter((node) => sectionOf(node) === section));
        return {
          ...tree,
          children: tree.children.flatMap<(typeof tree.children)[number]>((node) => {
            if (node === coreIndex) return [{
              type: 'folder' as const,
              name: 'Core',
              icon: coreIndex.icon,
              index: coreIndex,
              children: coreChildren,
            }];
            return coreChildren.includes(node) ? [] : [node];
          }),
        };
      },
    },
  }],
  i18n,
});

export function getPageImageUrl(page: (typeof source)['$inferPage']) {
  const segments = [...page.slugs, 'image.png'];

  return {
    segments,
    url: `/${[page.locale, ...docsImageRoute.split('/'), ...segments].filter(Boolean).join('/')}`,
  };
}

export function getPageMarkdownUrl(page: (typeof source)['$inferPage']) {
  const segments = [...page.slugs, 'content.md'];

  return {
    segments,
    url: `/${[page.locale, ...docsContentRoute.split('/'), ...segments].filter(Boolean).join('/')}`,
  };
}

export async function getLLMText(page: (typeof source)['$inferPage']) {
  const processed = await page.data.getText('processed');

  return `# ${page.data.title} (${page.url})

${processed}`;
}
