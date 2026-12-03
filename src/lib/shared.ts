export const appName = 'Codexa';
export const docsRoute = '/docs';
export const docsImageRoute = '/og/docs';
export const docsContentRoute = '/llms.mdx/docs';
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://codexa-docs.vercel.app').replace(/\/+$/, '');
export const unindexedDocRoutes = ['/docs/official-plugins/oauth'];
export const coreDocSections = ['configuration', 'store', 'cache', 'storage', 'logger', 'providers', 'utilities'];

export const gitConfig = {
  user: 'Codexa-by-HQ',
  repo: 'codexa-core',
  branch: 'master',
};

export const docsGitConfig = { ...gitConfig, repo: 'codexa-core-docs' };
