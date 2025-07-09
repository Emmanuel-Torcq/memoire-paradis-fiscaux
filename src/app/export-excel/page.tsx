'use client';

import React, { useEffect, useState } from 'react';

import { usePageMetadata } from '@/hooks/usePageMetadata';

import { Calendar, Download, FileSpreadsheet, Loader2, TrendingUp } from 'lucide-react';
import * as XLSX from 'xlsx';

// Interface pour les données des sociétés
interface Societe {
    nom: string;
    symbole: string;
    panamaPapers: boolean;
    bahamasLeaks?: boolean;
    paradisePapers?: boolean;
    pandoraPapers?: boolean;
    secteur?: string;
    type?: string;
}

// Interface pour les données boursières
interface StockData {
    timestamp: number[];
    open: number[];
    high: number[];
    low: number[];
    close: number[];
    volume: number[];
    adjClose: number[];
}

export default function ExportExcelPage() {
    // Métadonnées de la page
    usePageMetadata(
        'Export Excel - Données Boursières | Mémoire Paradis Fiscaux',
        'Exportez les données boursières des sociétés sélectionnées au format Excel avec un onglet par société. Données historiques complètes (OHLCV) pour votre analyse financière.',
        [
            'export excel',
            'données boursières',
            'OHLCV',
            'analyse financière',
            'sociétés CAC 40',
            'données historiques',
            'cours de bourse',
            'volumes',
            'export données',
            'tableau Excel'
        ]
    );

    // États
    const [societes, setSocietes] = useState<Societe[]>([]);
    const [selectedSocietes, setSelectedSocietes] = useState<string[]>([]);
    const [dateDebut, setDateDebut] = useState<string>('2015-04-03');
    const [dateFin, setDateFin] = useState<string>('2025-04-03');
    const [loading, setLoading] = useState(false);
    const [loadingSocietes, setLoadingSocietes] = useState(true);

    // Chargement des données des sociétés
    useEffect(() => {
        const loadSocietes = async () => {
            try {
                const response = await fetch('/societes.json');
                if (!response.ok) throw new Error('Failed to load societes');
                const data = await response.json();
                setSocietes(data.filter((s: Societe) => s.type !== 'indice'));

                // Sélection par défaut de quelques sociétés
                const defaultSelection = data
                    .filter((s: Societe) => s.type !== 'indice')
                    .slice(0, 5)
                    .map((s: Societe) => s.symbole);
                setSelectedSocietes(defaultSelection);
            } catch (error) {
                console.error('Error loading societes:', error);
            } finally {
                setLoadingSocietes(false);
            }
        };

        loadSocietes();
    }, []);

    // Fonction pour charger les données d'une société
    const loadStockData = async (symbol: string): Promise<StockData | null> => {
        try {
            const response = await fetch(`/cours-de-bourse-data/${symbol}.json`);
            if (!response.ok) throw new Error(`Failed to load ${symbol}`);

            const data = await response.json();
            const result = data.chart?.result?.[0];

            if (!result) return null;

            const timestamps = result.timestamp || [];
            const quotes = result.indicators?.quote?.[0] || {};
            const adjClose = result.indicators?.adjclose?.[0]?.adjclose || [];

            return {
                timestamp: timestamps,
                open: quotes.open || [],
                high: quotes.high || [],
                low: quotes.low || [],
                close: quotes.close || [],
                volume: quotes.volume || [],
                adjClose: adjClose
            };
        } catch (error) {
            console.error(`Error loading data for ${symbol}:`, error);
            return null;
        }
    };

    // Fonction pour filtrer les données par date
    const filterDataByDate = (data: StockData, startDate: string, endDate: string) => {
        const startTimestamp = new Date(startDate).getTime() / 1000;
        const endTimestamp = new Date(endDate).getTime() / 1000;

        const filteredIndices = data.timestamp
            .map((ts, index) => ({ ts, index }))
            .filter((item) => item.ts >= startTimestamp && item.ts <= endTimestamp)
            .map((item) => item.index);

        return {
            timestamp: filteredIndices.map((i) => data.timestamp[i]),
            open: filteredIndices.map((i) => data.open[i]),
            high: filteredIndices.map((i) => data.high[i]),
            low: filteredIndices.map((i) => data.low[i]),
            close: filteredIndices.map((i) => data.close[i]),
            volume: filteredIndices.map((i) => data.volume[i]),
            adjClose: filteredIndices.map((i) => data.adjClose[i])
        };
    };

    // Fonction pour calculer les indicateurs techniques
    const calculateTechnicalIndicators = (data: StockData) => {
        const indicators = [];

        for (let i = 0; i < data.timestamp.length; i++) {
            const date = new Date(data.timestamp[i] * 1000);

            // Calcul des variations
            const dailyChange =
                i > 0 && data.close[i - 1] ? ((data.close[i] - data.close[i - 1]) / data.close[i - 1]) * 100 : 0;

            // Calcul de la moyenne mobile 20 jours
            const ma20 = i >= 19 ? data.close.slice(i - 19, i + 1).reduce((a, b) => a + b, 0) / 20 : null;

            // Calcul du RSI simplifié (sur 14 jours)
            let rsi = null;
            if (i >= 14) {
                let gains = 0;
                let losses = 0;
                for (let j = i - 13; j <= i; j++) {
                    const change = data.close[j] - data.close[j - 1];
                    if (change > 0) gains += change;
                    else losses += Math.abs(change);
                }
                const avgGain = gains / 14;
                const avgLoss = losses / 14;
                const rs = avgGain / avgLoss;
                rsi = 100 - 100 / (1 + rs);
            }

            indicators.push({
                Date: date.toLocaleDateString('fr-FR'),
                'Date ISO': date.toISOString().split('T')[0],
                Ouverture: data.open[i] ? data.open[i].toFixed(2) : 'N/A',
                'Plus Haut': data.high[i] ? data.high[i].toFixed(2) : 'N/A',
                'Plus Bas': data.low[i] ? data.low[i].toFixed(2) : 'N/A',
                Clôture: data.close[i] ? data.close[i].toFixed(2) : 'N/A',
                'Clôture Ajustée': data.adjClose[i] ? data.adjClose[i].toFixed(2) : 'N/A',
                Volume: data.volume[i] || 0,
                'Variation %': dailyChange ? dailyChange.toFixed(2) : 'N/A',
                MM20: ma20 ? ma20.toFixed(2) : 'N/A',
                RSI: rsi ? rsi.toFixed(2) : 'N/A'
            });
        }

        return indicators;
    };

    // Fonction pour gérer la sélection des sociétés
    const handleSocieteSelection = (symbol: string, checked: boolean) => {
        if (checked) {
            setSelectedSocietes((prev) => [...prev, symbol]);
        } else {
            setSelectedSocietes((prev) => prev.filter((s) => s !== symbol));
        }
    };

    // Fonction pour sélectionner/désélectionner toutes les sociétés
    const handleSelectAll = () => {
        if (selectedSocietes.length === societes.length) {
            setSelectedSocietes([]);
        } else {
            setSelectedSocietes(societes.map((s) => s.symbole));
        }
    };

    // Fonction pour exporter en Excel
    const handleExportExcel = async () => {
        if (selectedSocietes.length === 0) {
            alert('Veuillez sélectionner au moins une société');
            return;
        }

        setLoading(true);

        try {
            const workbook = XLSX.utils.book_new();

            // Créer une feuille de résumé
            const summaryData = [
                { Paramètre: "Date d'export", Valeur: new Date().toLocaleString('fr-FR') },
                { Paramètre: 'Période analysée', Valeur: `${dateDebut} au ${dateFin}` },
                { Paramètre: 'Nombre de sociétés', Valeur: selectedSocietes.length },
                { Paramètre: 'Sociétés sélectionnées', Valeur: selectedSocietes.join(', ') },
                {},
                { Paramètre: 'Colonnes incluses', Valeur: 'Date, OHLCV, Variation %, MM20, RSI' },
                { Paramètre: 'Format des données', Valeur: 'Données quotidiennes' },
                { Paramètre: 'Source', Valeur: 'Yahoo Finance' }
            ];

            const summaryWs = XLSX.utils.json_to_sheet(summaryData);
            XLSX.utils.book_append_sheet(workbook, summaryWs, 'Résumé');

            // Traiter chaque société sélectionnée
            for (const symbol of selectedSocietes) {
                const societe = societes.find((s) => s.symbole === symbol);
                if (!societe) continue;

                const stockData = await loadStockData(symbol);
                if (!stockData) continue;

                const filteredData = filterDataByDate(stockData, dateDebut, dateFin);
                const indicators = calculateTechnicalIndicators(filteredData);

                if (indicators.length > 0) {
                    const ws = XLSX.utils.json_to_sheet(indicators);

                    // Définir la largeur des colonnes
                    ws['!cols'] = [
                        { width: 12 }, // Date
                        { width: 12 }, // Date ISO
                        { width: 12 }, // Ouverture
                        { width: 12 }, // Plus Haut
                        { width: 12 }, // Plus Bas
                        { width: 12 }, // Clôture
                        { width: 15 }, // Clôture Ajustée
                        { width: 15 }, // Volume
                        { width: 12 }, // Variation %
                        { width: 10 }, // MM20
                        { width: 8 } // RSI
                    ];

                    // Nom de l'onglet (limité à 31 caractères)
                    let sheetName = societe.nom.length > 31 ? societe.nom.substring(0, 28) + '...' : societe.nom;

                    // Remplacer les caractères non valides
                    sheetName = sheetName.replace(/[:\\/?*\[\]]/g, '_');

                    XLSX.utils.book_append_sheet(workbook, ws, sheetName);
                }
            }

            // Générer le nom du fichier
            const currentDate = new Date().toLocaleDateString('fr-FR').replace(/\//g, '-');
            const fileName = `Export_Societes_${dateDebut}_${dateFin}_${currentDate}.xlsx`;

            // Télécharger le fichier
            XLSX.writeFile(workbook, fileName);
        } catch (error) {
            console.error('Error exporting Excel:', error);
            alert("Erreur lors de l'export Excel");
        } finally {
            setLoading(false);
        }
    };

    if (loadingSocietes) {
        return (
            <div className='flex min-h-screen items-center justify-center'>
                <div className='text-center'>
                    <Loader2 className='mx-auto mb-4 h-8 w-8 animate-spin' />
                    <p>Chargement des sociétés...</p>
                </div>
            </div>
        );
    }

    return (
        <div className='container mx-auto space-y-6 p-6'>
            {/* En-tête */}
            <div className='mb-8 text-center'>
                <h1 className='mb-4 text-4xl font-bold text-gray-900'>Export Excel - Données Boursières</h1>
                <p className='text-lg text-gray-600'>
                    Exportez les données boursières des sociétés sélectionnées au format Excel avec un onglet par
                    société
                </p>
            </div>

            {/* Configuration */}
            <div className='rounded-lg bg-white p-6 shadow-lg'>
                <h2 className='mb-4 flex items-center gap-2 text-xl font-bold'>
                    <Calendar className='h-5 w-5' />
                    Configuration de l'export
                </h2>

                <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
                    {/* Période */}
                    <div className='space-y-4'>
                        <h3 className='font-semibold text-gray-800'>Période d'analyse</h3>
                        <div className='grid grid-cols-2 gap-4'>
                            <div>
                                <label className='mb-2 block text-sm font-medium'>Date de début</label>
                                <input
                                    type='date'
                                    value={dateDebut}
                                    onChange={(e) => setDateDebut(e.target.value)}
                                    className='w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none'
                                />
                            </div>
                            <div>
                                <label className='mb-2 block text-sm font-medium'>Date de fin</label>
                                <input
                                    type='date'
                                    value={dateFin}
                                    onChange={(e) => setDateFin(e.target.value)}
                                    className='w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none'
                                />
                            </div>
                        </div>
                    </div>

                    {/* Résumé de la sélection */}
                    <div className='space-y-4'>
                        <h3 className='font-semibold text-gray-800'>Résumé de la sélection</h3>
                        <div className='rounded-lg bg-gray-50 p-4'>
                            <div className='grid grid-cols-2 gap-4 text-sm'>
                                <div>
                                    <span className='font-medium'>Sociétés sélectionnées:</span>
                                    <span className='ml-2 text-blue-600'>{selectedSocietes.length}</span>
                                </div>
                                <div>
                                    <span className='font-medium'>Sociétés disponibles:</span>
                                    <span className='ml-2'>{societes.length}</span>
                                </div>
                            </div>
                            <div className='mt-2 text-xs text-gray-600'>
                                Données incluses: OHLCV, Variation %, MM20, RSI
                            </div>
                        </div>
                    </div>
                </div>

                {/* Boutons d'action */}
                <div className='mt-6 flex gap-4'>
                    <button
                        onClick={handleSelectAll}
                        className='rounded-md bg-gray-600 px-4 py-2 text-white transition-colors hover:bg-gray-700'>
                        {selectedSocietes.length === societes.length ? 'Désélectionner tout' : 'Sélectionner tout'}
                    </button>

                    <button
                        onClick={handleExportExcel}
                        disabled={loading || selectedSocietes.length === 0}
                        className='flex items-center gap-2 rounded-md bg-green-600 px-6 py-2 text-white transition-colors hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50'>
                        {loading ? (
                            <>
                                <Loader2 className='h-4 w-4 animate-spin' />
                                Génération en cours...
                            </>
                        ) : (
                            <>
                                <Download className='h-4 w-4' />
                                Exporter en Excel
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Sélection des sociétés */}
            <div className='rounded-lg bg-white p-6 shadow-lg'>
                <h2 className='mb-4 flex items-center gap-2 text-xl font-bold'>
                    <TrendingUp className='h-5 w-5' />
                    Sélection des sociétés ({selectedSocietes.length}/{societes.length})
                </h2>

                <div className='grid max-h-96 grid-cols-1 gap-4 overflow-y-auto md:grid-cols-2 lg:grid-cols-3'>
                    {societes.map((societe) => (
                        <div
                            key={societe.symbole}
                            className={`cursor-pointer rounded-lg border p-3 transition-colors ${
                                selectedSocietes.includes(societe.symbole)
                                    ? 'border-blue-300 bg-blue-50'
                                    : 'border-gray-200 bg-white hover:bg-gray-50'
                            }`}
                            onClick={() =>
                                handleSocieteSelection(societe.symbole, !selectedSocietes.includes(societe.symbole))
                            }>
                            <div className='flex items-center space-x-3'>
                                <input
                                    type='checkbox'
                                    checked={selectedSocietes.includes(societe.symbole)}
                                    onChange={(e) => handleSocieteSelection(societe.symbole, e.target.checked)}
                                    className='h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500'
                                />
                                <div className='min-w-0 flex-1'>
                                    <div className='truncate text-sm font-medium'>{societe.nom}</div>
                                    <div className='flex items-center gap-1 text-xs text-gray-500'>
                                        <span>{societe.symbole}</span>
                                        {societe.panamaPapers && (
                                            <span className='rounded bg-red-100 px-1 py-0.5 text-xs text-red-800'>
                                                Panama
                                            </span>
                                        )}
                                    </div>
                                    <div className='text-xs text-gray-400'>{societe.secteur}</div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Informations sur l'export */}
            <div className='rounded-lg bg-blue-50 p-6'>
                <h3 className='mb-3 flex items-center gap-2 font-semibold text-blue-900'>
                    <FileSpreadsheet className='h-5 w-5' />
                    Informations sur l'export Excel
                </h3>
                <div className='space-y-2 text-sm text-blue-800'>
                    <div>
                        • <strong>Format:</strong> Un onglet par société sélectionnée
                    </div>
                    <div>
                        • <strong>Données incluses:</strong> Date, Ouverture, Plus Haut, Plus Bas, Clôture, Volume,
                        Variation %, MM20, RSI
                    </div>
                    <div>
                        • <strong>Période:</strong> Données quotidiennes sur la période sélectionnée
                    </div>
                    <div>
                        • <strong>Indicateurs:</strong> Moyenne mobile 20 jours (MM20) et RSI (Relative Strength Index)
                    </div>
                    <div>
                        • <strong>Feuille résumé:</strong> Informations sur l'export et la sélection
                    </div>
                </div>
            </div>
        </div>
    );
}
