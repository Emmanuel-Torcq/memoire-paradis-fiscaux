import Image from 'next/image';
import Link from 'next/link';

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
                        Analyse de l'impact des Panama Papers sur les marchés financiers français
                    </h6>
                </div>

                {/* Cartes d'analyse */}
                <div className='grid w-full grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
                    <Link href='/analyse-panama-papers' className='group'>
                        <div className='rounded-lg border-l-4 border-red-500 bg-white p-6 shadow-lg transition-shadow hover:shadow-xl'>
                            <div className='mb-4 flex items-center'>
                                <span className='mr-3 text-3xl'>📈</span>
                                <h3 className='text-xl font-bold text-gray-800 group-hover:text-red-600'>
                                    Analyse Panama Papers
                                </h3>
                            </div>
                            <p className='mb-4 text-gray-600'>
                                Analyse comparative complète de l'impact du scandale sur les entreprises exposées vs non
                                exposées
                            </p>
                            <div className='text-sm text-gray-500'>
                                ✓ Évolution temporelle avec repère
                                <br />
                                ✓ Variations par période
                                <br />
                                ✓ Analyse des volumes
                                <br />✓ Distribution des rendements
                            </div>
                        </div>
                    </Link>

                    <Link href='/cours-de-bourse' className='group'>
                        <div className='rounded-lg border-l-4 border-blue-500 bg-white p-6 shadow-lg transition-shadow hover:shadow-xl'>
                            <div className='mb-4 flex items-center'>
                                <span className='mr-3 text-3xl'>💰</span>
                                <h3 className='text-xl font-bold text-gray-800 group-hover:text-blue-600'>
                                    Cours de Bourse
                                </h3>
                            </div>
                            <p className='mb-4 text-gray-600'>
                                Visualisation détaillée des cours de bourse avec données OHLC et analyses techniques
                            </p>
                            <div className='text-sm text-gray-500'>
                                ✓ Graphiques interactifs
                                <br />
                                ✓ Tableaux de données triables
                                <br />
                                ✓ Statistiques détaillées
                                <br />✓ Support CAC 40
                            </div>
                        </div>
                    </Link>

                    <Link href='/export-rapport' className='group'>
                        <div className='rounded-lg border-l-4 border-green-500 bg-white p-6 shadow-lg transition-shadow hover:shadow-xl'>
                            <div className='mb-4 flex items-center'>
                                <span className='mr-3 text-3xl'>📊</span>
                                <h3 className='text-xl font-bold text-gray-800 group-hover:text-green-600'>
                                    Export PDF
                                </h3>
                            </div>
                            <p className='mb-4 text-gray-600'>
                                Génération de rapports PDF complets avec tous les graphiques et analyses
                            </p>
                            <div className='text-sm text-gray-500'>
                                ✓ Rapports professionnels
                                <br />
                                ✓ Graphiques haute qualité
                                <br />
                                ✓ Statistiques intégrées
                                <br />✓ Format A4 optimisé
                            </div>
                        </div>
                    </Link>
                </div>

                {/* Présentation de l'étude */}
                <div className='w-full rounded-lg bg-gradient-to-r from-blue-50 to-indigo-50 p-6'>
                    <h3 className='mb-4 text-xl font-bold text-gray-800'>À propos de cette étude</h3>
                    <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
                        <div>
                            <h4 className='mb-2 font-semibold text-gray-700'>Contexte</h4>
                            <p className='text-sm text-gray-600'>
                                Le 3 avril 2016, le Consortium international des journalistes d'investigation (ICIJ) a
                                révélé les Panama Papers, exposant l'utilisation de sociétés offshore par de nombreuses
                                entreprises et personnalités mondiales.
                            </p>
                        </div>
                        <div>
                            <h4 className='mb-2 font-semibold text-gray-700'>Objectif</h4>
                            <p className='text-sm text-gray-600'>
                                Cette analyse examine l'impact de cette révélation sur les cours de bourse des
                                entreprises françaises du CAC 40, en comparant les entreprises exposées dans le scandale
                                avec un groupe de contrôle.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Liste des sociétés */}
            <div className='mt-8 w-full flex-1'>
                <h2 className='mb-6 text-2xl font-bold text-gray-800'>Sociétés du CAC 40 analysées</h2>
                <SocietesPage />
            </div>
        </>
    );
};

export default HomePage;
