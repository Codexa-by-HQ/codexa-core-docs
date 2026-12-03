import type { ReactNode } from "react";
import type { Metadata } from "next";
import { siteUrl } from '@/lib/shared';

const title = {
    default: 'Codexa, HTTP and Backend Packages',
    template: '%s | Codexa',
};

const description = 'Codexa provides separately released packages for HTTP, backend utilities, events, OpenAPI, SDK generation, and CLI workflows.';

export const metadata: Metadata = {
    metadataBase: new URL(siteUrl),
    title,
    description,
    keywords: [
        'Codexa Core',
        'Codexa HTTP',
        'TypeScript HTTP framework',
        'JetRouter',
        'Deno framework',
        'Deno HTTP framework',
        'plugin-first backend',
        'OpenAPI generator',
        'Deno MongoDB',
        'Deno Redis',
    ],
    authors: [{ name: 'Codexa-by-HQ' }],
    openGraph: {
        type: 'website',
        siteName: 'Codexa',
        url: siteUrl,
        title,
        description,
        locale: 'en_US',
        images: ['/en/og/docs/image.png'],
    },
    twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: ['/en/og/docs/image.png'],
    },
    robots: {
        index: true,
        follow: true,
    },
}

export default function RootLayout({ children }: { children: ReactNode }) {
    return children;
}
