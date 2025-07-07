import Link from 'next/link';

import ThemeSwitch from '@/app/graph/ThemeSwitch';

const NavigationBar = () => {
    return (
        <div className='flex w-full items-center justify-between gap-6 sm:justify-end sm:px-6'>
            <Link href='/cours-de-bourse'>Cours de bourse</Link>
        </div>
    );
};

export default NavigationBar;
