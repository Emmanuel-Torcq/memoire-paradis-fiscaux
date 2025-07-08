import Image from 'next/image';

import ExtensionDetails from '@/app/home/ExtensionDetails';
import NavigationBar from '@/app/home/NavigationBar';
import SetupDetails from '@/app/home/SetupDetails';

import SocietesPage from '../societes/page';

const HomePage: React.FC = () => {
    return (
        <>
            <div className='flex flex-col items-center gap-8 sm:items-start'>
                <div className='flex items-center gap-4'>
                    <h6 className='text-center text-2xl font-bold sm:text-left sm:text-3xl'>
                        Comparaison des entreprises impactées par les Panama papers de Avril 2015 à Avril 2016
                    </h6>
                </div>
            </div>
            <div className='w-full flex-1'>
                <SocietesPage />
            </div>
        </>
    );
};

export default HomePage;
