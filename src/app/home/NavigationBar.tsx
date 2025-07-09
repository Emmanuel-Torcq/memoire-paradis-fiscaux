import Image from 'next/image';
import Link from 'next/link';

import ThemeSwitch from '@/app/home/ThemeSwitch';

const NavigationBar = () => {
    return (
        <nav className='w-full border-b border-gray-100 bg-white shadow-md dark:border-gray-800 dark:bg-gray-900 dark:shadow-gray-800/20'>
            <div className='flex w-full items-center justify-between gap-6 px-4 py-3 sm:px-6'>
                {/* Logo Junia à gauche */}
                <Link href='/' className='flex items-center gap-2 transition-opacity hover:opacity-80'>
                    <Image src='/images/junia.avif' alt='Logo Junia' width={64} height={64} className='rounded-sm' />
                    <span className='hidden font-semibold text-blue-600 sm:inline dark:text-blue-400'>
                        HEI 5ème année - Mémoire Paradis Fiscaux
                    </span>
                </Link>

                {/* Navigation à droite */}
                <div className='flex items-center gap-6'>
                    <Link
                        href='/societes'
                        className='transition-colors hover:text-blue-600 dark:text-gray-200 dark:hover:text-blue-400'>
                        Sociétés CAC 40
                    </Link>
                    <Link
                        href='/analyse-panama-papers'
                        className='font-medium transition-colors hover:text-green-600 dark:text-gray-200 dark:hover:text-green-400'>
                        📈 Analyse Panama Papers
                    </Link>
                    <Link
                        href='/export-rapport'
                        className='font-medium transition-colors hover:text-red-600 dark:text-gray-200 dark:hover:text-red-400'>
                        📊 Export PDF
                    </Link>
                    <Link
                        href='/export-excel'
                        className='font-medium transition-colors hover:text-green-600 dark:text-gray-200 dark:hover:text-green-400'>
                        📋 Export Excel
                    </Link>
                    <Link
                        href='/a-propos'
                        className='font-medium transition-colors hover:text-orange-600 dark:text-gray-200 dark:hover:text-orange-400'>
                        ℹ️ À Propos
                    </Link>
                </div>
            </div>
        </nav>
    );
};

export default NavigationBar;
