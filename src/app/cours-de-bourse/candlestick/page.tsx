'use client';

import React, { Suspense, useEffect, useState } from 'react';

import { useSearchParams } from 'next/navigation';

import { usePageMetadata } from '@/hooks/usePageMetadata';

import CandlestickChart from './CandlestickChart';

interface Societe {
    nom: string;
    symbole: string;
}

// Composant qui utilise useSearchParams, enrobé dans Suspense
function StockSelectorContent() {
    const searchParams = useSearchParams();
    const symbolFromUrl = searchParams.get('symbol') || 'BNP.PA';

    // Métadonnées dynamiques pour le graphique chandelier
    usePageMetadata(
        `Graphique Chandelier ${symbolFromUrl} | Analyse Technique OHLC`,
        `Analysez ${symbolFromUrl} avec des graphiques chandelier professionnels (OHLC). Données en temps réel, indicateurs techniques, patterns de bougies et export Excel pour une analyse technique approfondie.`,
        [
            'chandelier OHLC',
            'graphique chandelier',
            symbolFromUrl,
            'analyse technique',
            'bougies japonaises',
            'trading',
            'indicateurs techniques',
            'patterns bougies',
            'open high low close',
            'analyse boursière',
            'graphiques boursiers',
            'day trading',
            'swing trading',
            'analyse chartiste',
            'support résistance',
            'tendances boursières',
            'volatilité',
            'volume trading'
        ]
    );

    const [selectedSymbol, setSelectedSymbol] = useState(symbolFromUrl);
    const [chartType, setChartType] = useState<'line' | 'candlestick'>('candlestick');
    const [symbols, setSymbols] = useState<Societe[]>([]);
    const [loading, setLoading] = useState(true);

    // Mettre à jour le symbole sélectionné quand l'URL change
    useEffect(() => {
        setSelectedSymbol(symbolFromUrl);
    }, [symbolFromUrl]);

    // Charger les symboles depuis le fichier JSON
    useEffect(() => {
        const fetchSymbols = async () => {
            try {
                const response = await fetch('/societes.json');
                if (!response.ok) {
                    throw new Error('Erreur lors du chargement des sociétés');
                }
                const data = await response.json();
                // Trier par ordre alphabétique
                const sortedData = data.sort((a: Societe, b: Societe) =>
                    a.nom.localeCompare(b.nom, 'fr', { sensitivity: 'base' })
                );
                setSymbols(sortedData);
            } catch (error) {
                console.error('Erreur lors du chargement des symboles:', error);
                // Fallback avec quelques symboles de base
                setSymbols([
                    { nom: 'BNP PARIBAS', symbole: 'BNP.PA' },
                    { nom: 'CREDIT AGRICOLE', symbole: 'ACA.PA' }
                ]);
            } finally {
                setLoading(false);
            }
        };

        fetchSymbols();
    }, []);

    return (
        <div className='container mx-auto px-4 py-8'>
            <h1 className='mb-8 text-center text-3xl font-bold'>
                {selectedSymbol === '^FCHI'
                    ? '📈 Indice CAC 40 - Analyse Avancée'
                    : "💰 Cours de Bourse - Sélecteur d'Actions"}
            </h1>

            {loading ? (
                <div className='flex min-h-[200px] items-center justify-center'>
                    <div className='text-lg'>Chargement des sociétés...</div>
                </div>
            ) : (
                <>
                    <div className='mb-6 grid grid-cols-1 gap-6 md:grid-cols-2'>
                        <div>
                            <label htmlFor='symbol-select' className='mb-2 block text-sm font-medium text-gray-700'>
                                {selectedSymbol === '^FCHI' ? 'Indice ou action :' : 'Choisir une action :'}
                            </label>
                            <select
                                id='symbol-select'
                                value={selectedSymbol}
                                onChange={(e) => setSelectedSymbol(e.target.value)}
                                className='block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 focus:outline-none sm:text-sm'>
                                {symbols.map((societe) => (
                                    <option key={societe.symbole} value={societe.symbole}>
                                        {societe.symbole === '^FCHI' ? '📈 ' : '💰 '}
                                        {societe.nom} ({societe.symbole})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label htmlFor='chart-type' className='mb-2 block text-sm font-medium text-gray-700'>
                                Type de graphique :
                            </label>
                            <select
                                id='chart-type'
                                value={chartType}
                                onChange={(e) => setChartType(e.target.value as 'line' | 'candlestick')}
                                className='block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 focus:outline-none sm:text-sm'>
                                <option value='candlestick'>Chandelier (OHLC)</option>
                                <option value='line'>Lignes (Ouverture/Clôture)</option>
                            </select>
                        </div>
                    </div>

                    <CandlestickChart symbol={selectedSymbol} chartType={chartType} />
                </>
            )}
        </div>
    );
}

// Composant principal avec Suspense
export default function StockSelectorDemo() {
    return (
        <Suspense
            fallback={
                <div className='container mx-auto px-4 py-8'>
                    <div className='flex min-h-[400px] items-center justify-center'>
                        <div className='text-lg'>Chargement...</div>
                    </div>
                </div>
            }>
            <StockSelectorContent />
        </Suspense>
    );
}
