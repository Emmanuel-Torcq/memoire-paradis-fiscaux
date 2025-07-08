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
    title: 'Mémoire Paradis Fiscaux',
    description: "Mémoire de fin d'études sur les paradis fiscaux",
    openGraph: {
        title: 'Mémoire Paradis Fiscaux',
        description: "Mémoire de fin d'études sur les paradis fiscaux"
    }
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
