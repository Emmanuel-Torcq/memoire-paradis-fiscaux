import Image from 'next/image';

import ExtensionDetails from '@/app/graph/ExtensionDetails';
import NavigationBar from '@/app/graph/NavigationBar';
import SetupDetails from '@/app/graph/SetupDetails';

import SocietesPage from '../societes/page';

const HomePage: React.FC = () => {
    return (
        <main className='mx-auto flex min-h-screen max-w-7xl flex-col gap-6 px-3 py-6 font-[family-name:var(--font-geist-sans)] sm:gap-12 sm:px-6'>
            <NavigationBar />
            <div className='flex flex-col items-center gap-8 sm:items-start'>
                <div className='flex items-center gap-4'>
                    <h6 className='text-center text-2xl font-bold sm:text-left sm:text-3xl'>
                        Mémoire Paradis Fiscaux - Comparaison des entreprises impactées par les Panama papers de Avril
                        2015 à Avril 2016
                    </h6>
                </div>
            </div>
            <div className='w-full flex-1'>
                <SocietesPage />
            </div>
        </main>
    );
};

export default HomePage;
