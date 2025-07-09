'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRef } from 'react';

import { useSearchParams } from 'next/navigation';

import { usePageMetadata } from '@/hooks/usePageMetadata';
import { exportSingleChart } from '@/utils/pdfExport';

import * as echarts from 'echarts';
import { ChevronDown, ChevronUp, Download, FileSpreadsheet, FileText } from 'lucide-react';
import * as XLSX from 'xlsx';

interface YahooFinanceData {
    meta: {
        longName?: string;
        shortName?: string;
        currency: string;
        symbol: string;
        instrumentType?: string;
    };
    timestamp: number[];
    indicators: {
        quote: Array<{
            close: number[];
            open: number[];
        }>;
    };
}

const CoursDeBoursePageContent = () => {
    const searchParams = useSearchParams();
    const symbol = searchParams.get('symbol') || 'BNP.PA'; // Utilise le paramètre URL ou BNP.PA par défaut

    // Métadonnées dynamiques basées sur le symbole
    usePageMetadata(
        `Cours de Bourse ${symbol} | Analyse Financière en Temps Réel`,
        `Consultez l'évolution du cours de bourse de ${symbol} avec nos graphiques interactifs. Données historiques, statistiques détaillées, export PDF/Excel et analyses techniques disponibles pour votre investissement.`,
        [
            'cours de bourse',
            symbol,
            'CAC 40',
            'bourse en temps réel',
            'analyse financière',
            'graphiques boursiers',
            'données financières',
            'indices boursiers',
            'export PDF',
            'export Excel',
            'analyse technique',
            'investissement',
            'finance',
            'marchés financiers',
            'cotations',
            'prix actions',
            'performance boursière',
            'suivi portefeuille'
        ]
    );

    const chartRef = useRef<HTMLDivElement>(null);
    const [data, setData] = useState<YahooFinanceData | null>(null);
    const [stats, setStats] = useState<{
        openingValue: number;
        closingValue: number;
        firstDate: string;
        lastDate: string;
        companyName: string;
        currency: string;
    } | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [isExporting, setIsExporting] = useState(false);
    const [tableData, setTableData] = useState<
        Array<{
            date: string;
            dateForSort: Date;
            open: number;
            close: number;
            variation: number;
            variationPercent: number;
        }>
    >([]);
    const [sortConfig, setSortConfig] = useState<{
        key: string;
        direction: 'asc' | 'desc';
    } | null>(null);
    const [showTable, setShowTable] = useState(false);

    // Fonction pour exporter en PDF
    const handleExportPDF = async () => {
        if (!chartRef.current || !data || !stats) {
            alert('Aucune donnée à exporter');
            return;
        }

        try {
            setIsExporting(true);

            await exportSingleChart(
                chartRef.current,
                {
                    symbol: symbol,
                    companyName: stats.companyName,
                    statsData: stats
                },
                {
                    title: 'Analyse Boursière',
                    subtitle: `${stats.companyName} (${symbol})`,
                    pageOrientation: 'landscape'
                }
            );
        } catch (error) {
            console.error("Erreur lors de l'export PDF:", error);
            alert("Erreur lors de l'export PDF");
        } finally {
            setIsExporting(false);
        }
    };

    // Fonction pour exporter en Excel
    const handleExportExcel = () => {
        if (tableData.length === 0) {
            alert('Aucune donnée à exporter');
            return;
        }

        try {
            // Préparer les données pour Excel
            const excelData = tableData.map((row) => {
                const precision = symbol === '^FCHI' ? 0 : 2;
                return {
                    Date: row.date,
                    [`${symbol === '^FCHI' ? 'Ouverture (indice)' : 'Ouverture'}`]: parseFloat(
                        row.open.toFixed(precision)
                    ),
                    [`${symbol === '^FCHI' ? 'Clôture (indice)' : 'Clôture'}`]: parseFloat(
                        row.close.toFixed(precision)
                    ),
                    [`${symbol === '^FCHI' ? 'Variation (points)' : 'Variation'}`]: parseFloat(
                        row.variation.toFixed(precision)
                    ),
                    'Variation %': parseFloat(row.variationPercent.toFixed(2)),
                    Unité: stats?.currency || 'EUR'
                };
            });

            // Ajouter les statistiques en haut
            const statsData = stats
                ? [
                      { Statistique: 'Entreprise', Valeur: stats.companyName, Unité: '', Date: '' },
                      { Statistique: 'Symbole', Valeur: symbol, Unité: '', Date: '' },
                      { Statistique: 'Devise/Unité', Valeur: stats.currency, Unité: '', Date: '' },
                      {
                          Statistique: `${symbol === '^FCHI' ? 'Ouverture (indice)' : 'Ouverture'}`,
                          Valeur: stats.openingValue.toFixed(symbol === '^FCHI' ? 0 : 2),
                          Unité: stats.currency,
                          Date: stats.firstDate
                      },
                      {
                          Statistique: `${symbol === '^FCHI' ? 'Clôture (indice)' : 'Clôture'}`,
                          Valeur: stats.closingValue.toFixed(symbol === '^FCHI' ? 0 : 2),
                          Unité: stats.currency,
                          Date: stats.lastDate
                      },
                      {
                          Statistique: 'Variation totale',
                          Valeur: `${(((stats.closingValue - stats.openingValue) / stats.openingValue) * 100).toFixed(2)}%`,
                          Unité: '',
                          Date: ''
                      },
                      {
                          Statistique: `${symbol === '^FCHI' ? 'Différence (points)' : 'Différence absolue'}`,
                          Valeur: (stats.closingValue - stats.openingValue).toFixed(symbol === '^FCHI' ? 0 : 2),
                          Unité: stats.currency,
                          Date: ''
                      },
                      {} // Ligne vide pour séparer
                  ]
                : [];

            // Créer le workbook
            const wb = XLSX.utils.book_new();

            // Feuille 1: Statistiques
            if (statsData.length > 0) {
                const statsWs = XLSX.utils.json_to_sheet(statsData);
                XLSX.utils.book_append_sheet(wb, statsWs, 'Statistiques');
            }

            // Feuille 2: Données détaillées
            const dataWs = XLSX.utils.json_to_sheet(excelData);
            XLSX.utils.book_append_sheet(wb, dataWs, 'Données détaillées');

            // Générer le nom de fichier
            const companyName = stats?.companyName || symbol;
            const currentDate = new Date().toLocaleDateString('fr-FR').replace(/\//g, '-');
            const fileName = `${companyName}_${symbol}_${currentDate}.xlsx`;

            // Télécharger le fichier
            XLSX.writeFile(wb, fileName);
        } catch (error) {
            console.error("Erreur lors de l'export Excel:", error);
            alert("Erreur lors de l'export Excel");
        }
    };

    // Fetch data from local JSON file based on symbol
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                setError(null);

                // Extract the company code from symbol (e.g., "BNP.PA" -> "BNP")
                const companyCode = symbol;
                const url = `/cours-de-bourse-data/${companyCode}.json`;

                const res = await fetch(url);
                if (!res.ok) {
                    throw new Error(`Fichier non trouvé pour le symbole: ${symbol}`);
                }
                const json = await res.json();
                const resultData = json.chart.result[0];
                setData(resultData);

                // Détecter si c'est l'indice CAC 40
                const isCAC40Index = symbol === '^FCHI' || resultData.meta.instrumentType === 'INDEX';

                // Calculer les statistiques avec les bonnes dates
                if (resultData.timestamp && resultData.indicators.quote[0]) {
                    const timestamps = resultData.timestamp;
                    const quotes = resultData.indicators.quote[0];

                    // Vérifier les données dans la console
                    console.log('Premier timestamp:', timestamps[0], '→', new Date(timestamps[0] * 1000));
                    console.log(
                        'Dernier timestamp:',
                        timestamps[timestamps.length - 1],
                        '→',
                        new Date(timestamps[timestamps.length - 1] * 1000)
                    );

                    // Filtrer les valeurs valides
                    const openValues = quotes.open.filter((val: number) => val !== null && !isNaN(val));
                    const closeValues = quotes.close.filter((val: number) => val !== null && !isNaN(val));

                    // Trouver les indices des premières et dernières valeurs valides
                    const firstOpenIndex = quotes.open.findIndex((val: number) => val !== null && !isNaN(val));
                    const lastCloseIndex =
                        quotes.close
                            .map((val: number, idx: number) => (val !== null && !isNaN(val) ? idx : -1))
                            .filter((idx: number) => idx !== -1)
                            .pop() || 0;

                    setStats({
                        openingValue: openValues[0] || 0,
                        closingValue: closeValues[closeValues.length - 1] || 0,
                        // Utiliser les timestamps réels correspondants aux données valides
                        firstDate: new Date(timestamps[firstOpenIndex] * 1000).toLocaleDateString('fr-FR'),
                        lastDate: new Date(timestamps[lastCloseIndex] * 1000).toLocaleDateString('fr-FR'),
                        companyName: resultData.meta.longName || resultData.meta.shortName || symbol,
                        currency: isCAC40Index ? 'points' : resultData.meta.currency || 'EUR'
                    });
                }
            } catch (error) {
                console.error('Erreur lors du chargement des données:', error);
                setError(error instanceof Error ? error.message : 'Erreur inconnue');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [symbol]);

    // Fonction pour trier le tableau
    const handleSort = (key: string) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    // Données triées pour le tableau
    const sortedTableData = React.useMemo(() => {
        if (!sortConfig) return tableData;

        return [...tableData].sort((a, b) => {
            const aValue = a[sortConfig.key as keyof typeof a];
            const bValue = b[sortConfig.key as keyof typeof b];

            if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
            if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });
    }, [tableData, sortConfig]);

    // Composant pour l'en-tête de colonne avec tri
    const SortableHeader = ({ column, children }: { column: string; children: React.ReactNode }) => (
        <th
            className='cursor-pointer px-4 py-3 text-left transition-colors select-none hover:bg-gray-100'
            onClick={() => handleSort(column)}>
            <div className='flex items-center gap-2'>
                {children}
                <div className='flex flex-col'>
                    <ChevronUp
                        className={`h-3 w-3 ${
                            sortConfig?.key === column && sortConfig.direction === 'asc'
                                ? 'text-blue-600'
                                : 'text-gray-400'
                        }`}
                    />
                    <ChevronDown
                        className={`-mt-1 h-3 w-3 ${
                            sortConfig?.key === column && sortConfig.direction === 'desc'
                                ? 'text-blue-600'
                                : 'text-gray-400'
                        }`}
                    />
                </div>
            </div>
        </th>
    );

    useEffect(() => {
        if (!data || !chartRef.current) return;

        const chart = echarts.init(chartRef.current);

        const timestamps = data.timestamp;
        const quotes = data.indicators.quote[0];

        // Détecter si c'est l'indice CAC 40
        const isCAC40Index = symbol === '^FCHI' || data.meta.instrumentType === 'INDEX';
        const currency = isCAC40Index ? 'points' : data.meta.currency || 'EUR';

        // Préparer les données avec les timestamps exacts et filtrer les valeurs nulles
        const validData = timestamps
            .map((ts: number, index: number) => {
                const open = quotes.open[index];
                const close = quotes.close[index];

                if (open !== null && close !== null && !isNaN(open) && !isNaN(close)) {
                    return {
                        date: new Date(ts * 1000).toLocaleDateString('fr-FR'),
                        timestamp: ts,
                        open,
                        close
                    };
                }
                return null;
            })
            .filter((item) => item !== null);

        const validDates = validData.map((item) => item!.date);
        const openData = validData.map((item) => item!.open);
        const closeData = validData.map((item) => item!.close);

        // Préparer les données pour le tableau
        const tableDataForState = validData.map((item) => {
            const variation = item!.close - item!.open;
            const variationPercent = (variation / item!.open) * 100;
            return {
                date: item!.date,
                dateForSort: new Date(item!.timestamp * 1000),
                open: item!.open,
                close: item!.close,
                variation,
                variationPercent
            };
        });
        setTableData(tableDataForState);

        const option = {
            title: {
                text: isCAC40Index
                    ? `📈 ${data.meta.longName || data.meta.shortName || symbol} (Indice Boursier)`
                    : `💰 Évolution du cours: ${data.meta.longName || data.meta.shortName || symbol}`,
                left: 'center',
                textStyle: {
                    color: isCAC40Index ? '#dc2626' : '#1f2937'
                },
                subtext: isCAC40Index
                    ? "Évolution de l'indice de référence français"
                    : `Évolution du cours en ${currency}`,
                subtextStyle: {
                    fontSize: 12,
                    color: '#666666'
                }
            },
            tooltip: {
                trigger: 'axis',
                formatter: function (params: any) {
                    const date = params[0].axisValue;
                    let content = `<strong>${date}</strong><br/>`;
                    params.forEach((param: any) => {
                        const label = isCAC40Index ? "Valeur de l'indice" : param.seriesName;
                        const unit = isCAC40Index ? 'points' : currency;
                        content += `${label}: <strong>${param.value.toFixed(2)} ${unit}</strong><br/>`;
                    });
                    if (isCAC40Index) {
                        content += '📊 Indice de référence des 40 plus grandes capitalisations françaises';
                    }
                    return content;
                }
            },
            legend: {
                data: isCAC40Index
                    ? ["Valeur d'ouverture (indice)", 'Valeur de clôture (indice)']
                    : ["Cours d'ouverture", 'Cours de clôture'],
                top: 60
            },
            grid: {
                top: 120,
                bottom: 60,
                left: '3%',
                right: '4%'
            },
            xAxis: {
                type: 'category',
                data: validDates,
                boundaryGap: false,
                axisLabel: {
                    rotate: 45,
                    formatter: function (value: string) {
                        // Afficher une date sur 5 pour éviter l'encombrement
                        const index = validDates.indexOf(value);
                        return index % 5 === 0 ? value : '';
                    }
                }
            },
            yAxis: {
                type: 'value',
                name: isCAC40Index ? "Valeur de l'indice (points)" : `Prix (${currency})`,
                nameTextStyle: {
                    color: isCAC40Index ? '#dc2626' : '#1f2937',
                    fontWeight: 'bold'
                },
                axisLabel: {
                    formatter: function (value: number) {
                        if (isCAC40Index) {
                            return value.toFixed(0) + ' pts';
                        } else {
                            return `${value.toFixed(2)} ${currency}`;
                        }
                    }
                }
            },
            series: [
                {
                    name: isCAC40Index ? "Valeur d'ouverture (indice)" : "Cours d'ouverture",
                    type: 'line',
                    data: openData,
                    smooth: true,
                    lineStyle: {
                        color: isCAC40Index ? '#dc2626' : '#1f77b4',
                        width: isCAC40Index ? 3 : 2
                    },
                    symbol: isCAC40Index ? 'diamond' : 'none',
                    symbolSize: isCAC40Index ? 4 : 2
                },
                {
                    name: isCAC40Index ? 'Valeur de clôture (indice)' : 'Cours de clôture',
                    type: 'line',
                    data: closeData,
                    smooth: true,
                    lineStyle: {
                        color: isCAC40Index ? '#b91c1c' : '#ff7f0e',
                        width: isCAC40Index ? 3 : 2
                    },
                    areaStyle: {
                        color: {
                            type: 'linear',
                            x: 0,
                            y: 0,
                            x2: 0,
                            y2: 1,
                            colorStops: isCAC40Index
                                ? [
                                      {
                                          offset: 0,
                                          color: 'rgba(220, 38, 38, 0.3)'
                                      },
                                      {
                                          offset: 1,
                                          color: 'rgba(220, 38, 38, 0.1)'
                                      }
                                  ]
                                : [
                                      {
                                          offset: 0,
                                          color: 'rgba(255, 127, 14, 0.3)'
                                      },
                                      {
                                          offset: 1,
                                          color: 'rgba(255, 127, 14, 0.1)'
                                      }
                                  ]
                        }
                    },
                    symbol: isCAC40Index ? 'diamond' : 'none',
                    symbolSize: isCAC40Index ? 4 : 2
                }
            ]
        };

        chart.setOption(option);

        return () => chart.dispose();
    }, [data, symbol]);

    // Gestion des états de chargement et d'erreur
    if (loading) {
        return (
            <div className='container mx-auto px-4 py-8'>
                <div className='flex min-h-[400px] items-center justify-center'>
                    <div className='text-lg'>Chargement des données pour {symbol}...</div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className='container mx-auto px-4 py-8'>
                <div className='flex min-h-[400px] items-center justify-center'>
                    <div className='text-center'>
                        <div className='mb-4 text-lg text-red-500'>Erreur: {error}</div>
                        <button
                            onClick={() => window.location.reload()}
                            className='rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600'>
                            Réessayer
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className='container mx-auto px-4 py-8'>
            <div className='mb-6'>
                <h1 className='mb-2 text-center text-3xl font-bold'>
                    {symbol === '^FCHI' ? '📈 Indice CAC 40' : '💰 Cours de Bourse'}
                </h1>
                <p className='text-center text-gray-600'>
                    Symbole: <span className='font-semibold'>{symbol}</span>
                    {symbol === '^FCHI' && (
                        <span className='ml-2 text-sm text-red-600'>(Indice de référence français)</span>
                    )}
                </p>

                {/* Bouton d'export PDF */}
                <div className='mt-4 flex justify-center gap-4'>
                    <button
                        onClick={handleExportPDF}
                        disabled={isExporting || loading || !!error}
                        className='flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 font-medium text-white shadow-md transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50'>
                        {isExporting ? (
                            <>
                                <Download className='h-4 w-4 animate-spin' />
                                Export en cours...
                            </>
                        ) : (
                            <>
                                <FileText className='h-4 w-4' />
                                Exporter en PDF
                            </>
                        )}
                    </button>

                    <button
                        onClick={handleExportExcel}
                        disabled={loading || !!error || tableData.length === 0}
                        className='flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 font-medium text-white shadow-md transition-colors hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50'>
                        <FileSpreadsheet className='h-4 w-4' />
                        Exporter en Excel
                    </button>

                    <button
                        onClick={() => setShowTable(!showTable)}
                        className='flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-medium text-white shadow-md transition-colors hover:bg-blue-700'>
                        📊 {showTable ? 'Masquer' : 'Afficher'} le tableau
                    </button>
                </div>
            </div>

            <div className='w-full'>
                {/* Statistiques */}
                {stats && (
                    <div className='mb-6 rounded-lg bg-gray-50 p-4 shadow-sm'>
                        <h3 className='mb-3 text-lg font-semibold text-gray-800'>
                            {symbol === '^FCHI'
                                ? `📊 Statistiques de l'indice - ${stats.companyName}`
                                : `Statistiques de la période - ${stats.companyName}`}
                        </h3>
                        <div className='grid grid-cols-2 gap-4 md:grid-cols-4'>
                            <div className='text-center'>
                                <div
                                    className={`text-2xl font-bold ${symbol === '^FCHI' ? 'text-red-600' : 'text-blue-600'}`}>
                                    {stats.openingValue.toFixed(symbol === '^FCHI' ? 0 : 2)} {stats.currency}
                                </div>
                                <div className='text-sm text-gray-600'>
                                    {symbol === '^FCHI' ? 'Ouverture (indice)' : 'Ouverture'}
                                    <br />({stats.firstDate})
                                </div>
                            </div>
                            <div className='text-center'>
                                <div
                                    className={`text-2xl font-bold ${symbol === '^FCHI' ? 'text-red-800' : 'text-orange-600'}`}>
                                    {stats.closingValue.toFixed(symbol === '^FCHI' ? 0 : 2)} {stats.currency}
                                </div>
                                <div className='text-sm text-gray-600'>
                                    {symbol === '^FCHI' ? 'Clôture (indice)' : 'Clôture'}
                                    <br />({stats.lastDate})
                                </div>
                            </div>
                            <div className='text-center'>
                                <div className='text-2xl font-bold text-green-600'>
                                    {(((stats.closingValue - stats.openingValue) / stats.openingValue) * 100).toFixed(
                                        2
                                    )}
                                    %
                                </div>
                                <div className='text-sm text-gray-600'>Variation totale</div>
                            </div>
                            <div className='text-center'>
                                <div className='text-2xl font-bold text-purple-600'>
                                    {(stats.closingValue - stats.openingValue).toFixed(symbol === '^FCHI' ? 0 : 2)}{' '}
                                    {stats.currency}
                                </div>
                                <div className='text-sm text-gray-600'>
                                    {symbol === '^FCHI' ? 'Différence (points)' : 'Différence absolue'}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Graphique */}
                <div ref={chartRef} style={{ width: '100%', height: '500px' }} />

                {/* Tableau des données */}
                {showTable && tableData.length > 0 && (
                    <div className='mt-8'>
                        <div className='mb-4 flex items-center justify-between'>
                            <h3 className='text-lg font-semibold text-gray-800'>
                                📊 Données détaillées ({tableData.length} points)
                            </h3>
                            <div className='text-sm text-gray-600'>Cliquez sur les en-têtes pour trier</div>
                        </div>

                        <div className='overflow-x-auto rounded-lg border border-gray-200 shadow-sm'>
                            <table className='min-w-full bg-white'>
                                <thead className='border-b border-gray-200 bg-gray-50'>
                                    <tr>
                                        <SortableHeader column='dateForSort'>Date</SortableHeader>
                                        <SortableHeader column='open'>
                                            {symbol === '^FCHI' ? 'Ouverture (indice)' : 'Ouverture'}
                                        </SortableHeader>
                                        <SortableHeader column='close'>
                                            {symbol === '^FCHI' ? 'Clôture (indice)' : 'Clôture'}
                                        </SortableHeader>
                                        <SortableHeader column='variation'>
                                            {symbol === '^FCHI' ? 'Variation (points)' : 'Variation'}
                                        </SortableHeader>
                                        <SortableHeader column='variationPercent'>Variation %</SortableHeader>
                                    </tr>
                                </thead>
                                <tbody className='divide-y divide-gray-200'>
                                    {sortedTableData.map((row, index) => {
                                        const precision = symbol === '^FCHI' ? 0 : 2;
                                        const isPositive = row.variation >= 0;

                                        return (
                                            <tr key={index} className='transition-colors hover:bg-gray-50'>
                                                <td className='px-4 py-3 text-sm font-medium text-gray-900'>
                                                    {row.date}
                                                </td>
                                                <td className='px-4 py-3 text-sm text-gray-700'>
                                                    {row.open.toFixed(precision)} {stats?.currency}
                                                </td>
                                                <td className='px-4 py-3 text-sm text-gray-700'>
                                                    {row.close.toFixed(precision)} {stats?.currency}
                                                </td>
                                                <td
                                                    className={`px-4 py-3 text-sm font-medium ${
                                                        isPositive ? 'text-green-600' : 'text-red-600'
                                                    }`}>
                                                    {isPositive ? '+' : ''}
                                                    {row.variation.toFixed(precision)} {stats?.currency}
                                                </td>
                                                <td
                                                    className={`px-4 py-3 text-sm font-medium ${
                                                        isPositive ? 'text-green-600' : 'text-red-600'
                                                    }`}>
                                                    {isPositive ? '+' : ''}
                                                    {row.variationPercent.toFixed(2)}%
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Résumé du tableau */}
                        <div className='mt-4 grid grid-cols-2 gap-4 rounded-lg bg-gray-50 p-4 md:grid-cols-4'>
                            <div className='text-center'>
                                <div className='text-lg font-semibold text-blue-600'>
                                    {tableData.filter((row) => row.variation > 0).length}
                                </div>
                                <div className='text-xs text-gray-600'>Jours positifs</div>
                            </div>
                            <div className='text-center'>
                                <div className='text-lg font-semibold text-red-600'>
                                    {tableData.filter((row) => row.variation < 0).length}
                                </div>
                                <div className='text-xs text-gray-600'>Jours négatifs</div>
                            </div>
                            <div className='text-center'>
                                <div className='text-lg font-semibold text-green-600'>
                                    {Math.max(...tableData.map((row) => row.variationPercent)).toFixed(2)}%
                                </div>
                                <div className='text-xs text-gray-600'>Plus forte hausse</div>
                            </div>
                            <div className='text-center'>
                                <div className='text-lg font-semibold text-red-600'>
                                    {Math.min(...tableData.map((row) => row.variationPercent)).toFixed(2)}%
                                </div>
                                <div className='text-xs text-gray-600'>Plus forte baisse</div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

const CoursDeBoursePage = () => {
    return (
        <Suspense
            fallback={
                <div className='container mx-auto px-4 py-8'>
                    <div className='flex min-h-[400px] items-center justify-center'>
                        <div className='text-lg'>Chargement...</div>
                    </div>
                </div>
            }>
            <CoursDeBoursePageContent />
        </Suspense>
    );
};

export default CoursDeBoursePage;
