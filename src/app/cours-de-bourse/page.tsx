'use client';

import React, { useEffect, useState } from 'react';
import { useRef } from 'react';

import { useSearchParams } from 'next/navigation';

import { exportSingleChart } from '@/utils/pdfExport';

import * as echarts from 'echarts';
import { Download, FileText } from 'lucide-react';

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

const CoursDeBoursePage = () => {
    const searchParams = useSearchParams();
    const symbol = searchParams.get('symbol') || 'BNP.PA'; // Utilise le paramètre URL ou BNP.PA par défaut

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
                top: 30
            },
            grid: {
                top: 80,
                bottom: 60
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
                <div className='mt-4 flex justify-center'>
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
            </div>
        </div>
    );
};

export default CoursDeBoursePage;
