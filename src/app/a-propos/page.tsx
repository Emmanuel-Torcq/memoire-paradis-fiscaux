'use client';

import React from 'react';

import { usePageMetadata } from '@/hooks/usePageMetadata';

import { BarChart3, Database, ExternalLink, FileText, GraduationCap, Image, Target, Users } from 'lucide-react';

export default function AboutPage() {
    // Métadonnées pour la page À propos
    usePageMetadata(
        "À Propos | Mémoire Paradis Fiscaux - Cadre de l'Étude",
        "Découvrez le cadre académique et technique de ce mémoire HEI sur l'impact des Panama Papers. Sources de données, encadrement universitaire, et méthodologie de recherche détaillée.",
        [
            'à propos',
            'mémoire HEI',
            'Emmanuel Torcq',
            'Van-Hong VU',
            'Yahoo Finance',
            'Panama Papers',
            'cadre étude',
            'méthodologie',
            'sources données',
            'encadrement universitaire',
            'recherche académique',
            'analyse financière'
        ]
    );

    return (
        <div className='container mx-auto space-y-8 p-6'>
            {/* En-tête */}
            <div className='text-center'>
                <h1 className='mb-4 text-4xl font-bold text-gray-900'>À Propos de cette Étude</h1>

                {/* Conteneur flex pour image à gauche et texte à droite */}
                <div className='mt-6 flex items-center justify-center gap-6'>
                    {/* Image money à gauche */}
                    <div className='flex-shrink-0'>
                        <img
                            src='/images/money.png'
                            width={400}
                            height={400}
                            alt='Money illustration'
                            className='rounded-lg shadow-md'
                        />
                    </div>

                    {/* Texte à droite */}
                    <div className='max-w-md flex-1 text-left'>
                        <p className='text-lg leading-relaxed text-gray-600'>
                            Cadre académique et technique du mémoire d'analyse de l'impact des Panama Papers sur les
                            marchés financiers français.
                        </p>
                        <div className='mt-4 text-sm text-gray-500'>
                            <p>
                                <strong>Contexte :</strong> Mémoire de fin d'études HEI
                            </p>
                            <p>
                                <strong>Spécialisation :</strong> Finance d'entreprise
                            </p>
                            <p>
                                <strong>Année :</strong> 2024-2025
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Section Contexte académique */}
            <div className='rounded-lg bg-white p-6 shadow-lg'>
                <div className='mb-4 flex items-center gap-3'>
                    <GraduationCap className='h-6 w-6 text-blue-600' />
                    <h2 className='text-2xl font-bold text-gray-900'>Contexte Académique</h2>
                </div>

                <div className='grid gap-6 md:grid-cols-2'>
                    <div className='space-y-4'>
                        <div>
                            <h3 className='mb-2 text-lg font-semibold text-gray-800'>Formation</h3>
                            <p className='text-gray-600'>
                                Mémoire de fin d'études - <strong>HEI Lille</strong>
                                <br />
                                5ème année - Cycle Ingénieur
                                <br />
                                Spécialisation Finance d'entreprise
                            </p>
                        </div>

                        <div>
                            <h3 className='mb-2 text-lg font-semibold text-gray-800'>Objectif de l'Étude</h3>
                            <p className='text-gray-600'>
                                Analyser quantitativement l'impact du scandale des Panama Papers (avril 2016) sur les
                                cours de bourse des entreprises françaises exposées versus non exposées.
                            </p>
                        </div>
                    </div>

                    <div className='space-y-4'>
                        <div>
                            <h3 className='mb-2 text-lg font-semibold text-gray-800'>Période d'Étude</h3>
                            <p className='text-gray-600'>
                                <strong>Événement central :</strong> 3 avril 2016 (révélation Panama Papers)
                                <br />
                                <strong>Données analysées :</strong> 2014-2018
                                <br />
                                <strong>Fenêtres d'analyse :</strong> 3 mois à 2 ans autour de l'événement
                            </p>
                        </div>

                        <div>
                            <h3 className='mb-2 text-lg font-semibold text-gray-800'>Méthodologie</h3>
                            <p className='text-gray-600'>
                                Analyse comparative événementielle avec groupe de contrôle, étude des variations de
                                cours et volumes de transaction.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Section Équipe */}
            <div className='rounded-lg bg-white p-6 shadow-lg'>
                <div className='mb-4 flex items-center gap-3'>
                    <Users className='h-6 w-6 text-green-600' />
                    <h2 className='text-2xl font-bold text-gray-900'>Équipe</h2>
                </div>

                <div className='grid gap-6 md:grid-cols-2'>
                    {/* Étudiant */}
                    <div className='rounded-lg bg-blue-50 p-4'>
                        <div className='mb-3 flex items-center gap-3'>
                            <div className='flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-white'>
                                <GraduationCap className='h-6 w-6' />
                            </div>
                            <div>
                                <h3 className='text-lg font-semibold text-gray-900'>Emmanuel Torcq</h3>
                                <p className='text-sm text-gray-600'>Étudiant - HEI 5ème année</p>
                            </div>
                        </div>
                        <p className='mb-3 text-gray-700'>
                            Réalisation de l'étude, développement de l'application web, analyse des données financières
                            et rédaction du mémoire.
                        </p>
                        <a
                            href='https://www.linkedin.com/in/emmanuel-torcq/'
                            target='_blank'
                            rel='noopener noreferrer'
                            className='inline-flex items-center gap-2 text-blue-600 hover:text-blue-800'>
                            <ExternalLink className='h-4 w-4' />
                            Profil LinkedIn
                        </a>
                    </div>

                    {/* Encadrant */}
                    <div className='rounded-lg bg-green-50 p-4'>
                        <div className='mb-3 flex items-center gap-3'>
                            <div className='flex h-12 w-12 items-center justify-center rounded-full bg-green-600 text-white'>
                                <FileText className='h-6 w-6' />
                            </div>
                            <div>
                                <h3 className='text-lg font-semibold text-gray-900'>Van-Hong VU</h3>
                                <p className='text-sm text-gray-600'>Encadrant - HEI Lille</p>
                            </div>
                        </div>
                        <p className='mb-3 text-gray-700'>
                            Encadrement méthodologique, supervision de l'analyse financière et validation des résultats
                            de recherche.
                        </p>
                        <a
                            href='https://www.linkedin.com/in/van-hong-vu-b9586b33'
                            target='_blank'
                            rel='noopener noreferrer'
                            className='inline-flex items-center gap-2 text-green-600 hover:text-green-800'>
                            <ExternalLink className='h-4 w-4' />
                            Profil LinkedIn
                        </a>
                    </div>
                </div>
            </div>

            {/* Section Sources et Données */}
            <div className='rounded-lg bg-white p-6 shadow-lg'>
                <div className='mb-4 flex items-center gap-3'>
                    <Database className='h-6 w-6 text-purple-600' />
                    <h2 className='text-2xl font-bold text-gray-900'>Sources de Données</h2>
                </div>

                <div className='space-y-6'>
                    <div className='rounded-lg bg-purple-50 p-4'>
                        <div className='mb-3 flex items-center gap-3'>
                            <BarChart3 className='h-6 w-6 text-purple-600' />
                            <h3 className='text-lg font-semibold text-gray-900'>Yahoo Finance API</h3>
                        </div>
                        <p className='mb-3 text-gray-700'>
                            <strong>Source principale :</strong> Données financières historiques extraites via Yahoo
                            Finance
                        </p>
                        <div className='grid gap-4 md:grid-cols-2'>
                            <div>
                                <h4 className='font-semibold text-gray-800'>Données récupérées :</h4>
                                <ul className='mt-2 list-inside list-disc text-gray-600'>
                                    <li>Cours d'ouverture et de clôture</li>
                                    <li>Plus hauts et plus bas (OHLC)</li>
                                    <li>Volumes de transaction</li>
                                    <li>Données quotidiennes 2014-2018</li>
                                </ul>
                            </div>
                            <div>
                                <h4 className='font-semibold text-gray-800'>Entreprises analysées :</h4>
                                <ul className='mt-2 list-inside list-disc text-gray-600'>
                                    <li>BNP Paribas, Société Générale</li>
                                    <li>Crédit Agricole, Schneider Electric</li>
                                    <li>Saint-Gobain (exposées)</li>
                                    <li>+ Groupe de contrôle</li>
                                </ul>
                            </div>
                        </div>
                        <a
                            href='https://finance.yahoo.com'
                            target='_blank'
                            rel='noopener noreferrer'
                            className='mt-3 inline-flex items-center gap-2 text-purple-600 hover:text-purple-800'>
                            <ExternalLink className='h-4 w-4' />
                            Yahoo Finance
                        </a>
                    </div>

                    <div className='rounded-lg bg-yellow-50 p-4'>
                        <div className='mb-3 flex items-center gap-3'>
                            <FileText className='h-6 w-6 text-yellow-600' />
                            <h3 className='text-lg font-semibold text-gray-900'>Sources Documentaires</h3>
                        </div>
                        <div className='grid gap-4 md:grid-cols-2'>
                            <div>
                                <h4 className='font-semibold text-gray-800'>Panama Papers :</h4>
                                <ul className='mt-2 list-inside list-disc text-gray-600'>
                                    <li>Publications ICIJ</li>
                                    <li>Listes d'entreprises exposées</li>
                                    <li>Chronologie des révélations</li>
                                </ul>
                            </div>
                            <div>
                                <h4 className='font-semibold text-gray-800'>Littérature académique :</h4>
                                <ul className='mt-2 list-inside list-disc text-gray-600'>
                                    <li>Études d'événements financiers</li>
                                    <li>Impact des scandales</li>
                                    <li>Méthodologies quantitatives</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Section Outils & Technologies */}
            <div className='rounded-lg bg-white p-6 shadow-lg'>
                <div className='mb-4 flex items-center gap-3'>
                    <Target className='h-6 w-6 text-red-600' />
                    <h2 className='text-2xl font-bold text-gray-900'>Outils & Technologies</h2>
                </div>

                <div className='grid gap-6 md:grid-cols-3'>
                    <div>
                        <h3 className='mb-3 text-lg font-semibold text-gray-800'>Développement Web</h3>
                        <ul className='space-y-1 text-gray-600'>
                            <li>• Next.js 15 (React)</li>
                            <li>• TypeScript</li>
                            <li>• Tailwind CSS</li>
                            <li>• Vercel (déploiement)</li>
                        </ul>
                    </div>
                    <div>
                        <h3 className='mb-3 text-lg font-semibold text-gray-800'>Visualisation</h3>
                        <ul className='space-y-1 text-gray-600'>
                            <li>• ECharts (graphiques)</li>
                            <li>• Lucide React (icônes)</li>
                            <li>• Export PDF/Excel</li>
                            <li>• Graphiques chandelier</li>
                        </ul>
                    </div>
                    <div>
                        <h3 className='mb-3 text-lg font-semibold text-gray-800'>Analyse Données</h3>
                        <ul className='space-y-1 text-gray-600'>
                            <li>• Analyse statistique</li>
                            <li>• Comparaisons groupes</li>
                            <li>• Calculs de variations</li>
                            <li>• Tests d'hypothèses</li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className='rounded-lg bg-gray-50 p-6 text-center'>
                <p className='text-gray-600'>
                    <strong>Année académique :</strong> 2024-2025 |<strong className='ml-2'>Institution :</strong> HEI
                    Lille |<strong className='ml-2'>Domaine :</strong> Finance & Analyse de Données
                </p>
                <p className='mt-2 text-sm text-gray-500'>
                    Cette étude est réalisée dans un cadre académique et pédagogique.
                </p>
            </div>
        </div>
    );
}
