import type { ReactNode } from 'react';

import type { Metadata } from 'next';
import localFont from 'next/font/local';

import { ThemeProvider } from 'next-themes';

import '@/app/globals.css';

import NavigationBar from './home/NavigationBar';

const geistSans = localFont({
    src: './fonts/GeistVF.woff',
    variable: '--font-geist-sans',
    weight: '100 900'
});
const geistMono = localFont({
    src: './fonts/GeistMonoVF.woff',
    variable: '--font-geist-mono',
    weight: '100 900'
});

export const metadata: Metadata = {
    metadataBase: new URL('https://memoire-paradis-fiscaux.vercel.app'),
    title: 'Mémoire Paradis Fiscaux | Analyse Impact Panama Papers',
    description:
        "Mémoire de fin d'études HEI analysant l'impact des paradis fiscaux et du scandale Panama Papers sur les marchés financiers français. Données historiques, analyses comparatives et outils d'export inclus.",
    keywords: [
        'paradis fiscaux',
        'Panama Papers',
        'évasion fiscale',
        'analyse financière',
        'mémoire finance',
        'HEI',
        'cours de bourse',
        'CAC 40',
        'impact économique',
        'scandales financiers',
        'optimisation fiscale',
        'marchés financiers',
        'entreprises françaises',
        'analyse quantitative',
        'données historiques'
    ],
    authors: [{ name: 'Emmanuel Torcq - HEI 5ème année' }],
    openGraph: {
        title: 'Mémoire Paradis Fiscaux - Analyse Impact Panama Papers',
        description: "Étude approfondie de l'impact des paradis fiscaux sur les marchés financiers français",
        type: 'website',
        locale: 'fr_FR',
        siteName: 'Mémoire Paradis Fiscaux',
        images: [
            {
                url: '/images/money.png',
                width: 1200,
                height: 630,
                alt: 'Analyse financière - Mémoire Paradis Fiscaux'
            }
        ]
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Mémoire Paradis Fiscaux',
        description: "Analyse de l'impact des Panama Papers sur les entreprises françaises",
        images: ['/images/money.png']
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            'max-image-preview': 'large',
            'max-snippet': -1
        }
    },
    category: 'Education'
};

const Layout = ({ children }: Readonly<{ children: ReactNode }>) => {
    return (
        // ? https://github.com/pacocoursey/next-themes?tab=readme-ov-file#with-app
        // ? https://react.dev/reference/react-dom/client/hydrateRoot#suppressing-unavoidable-hydration-mismatch-errors
        <html suppressHydrationWarning lang='en'>
            <body className={`${geistSans.variable} ${geistMono.variable} bg-background text-foreground antialiased`}>
                <ThemeProvider attribute='class'>
                    <main className='mx-auto flex min-h-screen max-w-7xl flex-col gap-6 px-3 py-6 font-[family-name:var(--font-geist-sans)] sm:gap-12 sm:px-6'>
                        <NavigationBar />
                        {children}
                    </main>
                </ThemeProvider>
            </body>
        </html>
    );
};

export default Layout;
