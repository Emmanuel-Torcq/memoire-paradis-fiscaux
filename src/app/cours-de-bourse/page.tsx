'use client';

import React, { useEffect, useState } from 'react';
import { useRef } from 'react';

import { useSearchParams } from 'next/navigation';

import * as echarts from 'echarts';

interface YahooFinanceData {
    meta: {
        longName?: string;
        shortName?: string;
        currency: string;
        symbol: string;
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

                // Calculer les statistiques
                if (resultData.indicators.quote[0]) {
                    const openPrices = resultData.indicators.quote[0].open;
                    const closePrices = resultData.indicators.quote[0].close;
                    const timestamps = resultData.timestamp;

                    setStats({
                        openingValue: openPrices[0], // Premier prix d'ouverture
                        closingValue: closePrices[closePrices.length - 1], // Dernier prix de clôture
                        firstDate: new Date(timestamps[0] * 1000).toLocaleDateString('fr-FR'),
                        lastDate: new Date(timestamps[timestamps.length - 1] * 1000).toLocaleDateString('fr-FR'),
                        companyName: resultData.meta.longName || resultData.meta.shortName || symbol,
                        currency: resultData.meta.currency || 'EUR'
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
        const dates = data.timestamp.map((ts: number) => new Date(ts * 1000).toLocaleDateString('fr-FR'));
        const openPrices = data.indicators.quote[0].open;
        const closePrices = data.indicators.quote[0].close;

        const option = {
            title: {
                text: `Évolution du cours: ${data.meta.longName || data.meta.shortName || symbol}`,
                left: 'center'
            },
            tooltip: {
                trigger: 'axis',
                formatter: function (params: any) {
                    const date = params[0].axisValue;
                    const currency = data.meta.currency || 'EUR';
                    let content = `<strong>${date}</strong><br/>`;
                    params.forEach((param: any) => {
                        content += `${param.seriesName}: <strong>${param.value.toFixed(2)} ${currency}</strong><br/>`;
                    });
                    return content;
                }
            },
            legend: {
                data: ["Cours d'ouverture", 'Cours de clôture'],
                top: 30
            },
            grid: {
                top: 80,
                bottom: 60
            },
            xAxis: {
                type: 'category',
                data: dates,
                boundaryGap: false
            },
            yAxis: {
                type: 'value',
                axisLabel: {
                    formatter: `{value} ${data.meta.currency || 'EUR'}`
                }
            },
            series: [
                {
                    name: "Cours d'ouverture",
                    type: 'line',
                    data: openPrices,
                    smooth: true,
                    lineStyle: {
                        color: '#1f77b4'
                    },
                    symbol: 'none'
                },
                {
                    name: 'Cours de clôture',
                    type: 'line',
                    data: closePrices,
                    smooth: true,
                    lineStyle: {
                        color: '#ff7f0e'
                    },
                    areaStyle: {
                        color: {
                            type: 'linear',
                            x: 0,
                            y: 0,
                            x2: 0,
                            y2: 1,
                            colorStops: [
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
                    symbol: 'none'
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
                <h1 className='mb-2 text-center text-3xl font-bold'>Cours de Bourse</h1>
                <p className='text-center text-gray-600'>
                    Symbole: <span className='font-semibold'>{symbol}</span>
                </p>
            </div>

            <div className='w-full'>
                {/* Statistiques */}
                {stats && (
                    <div className='mb-6 rounded-lg bg-gray-50 p-4 shadow-sm'>
                        <h3 className='mb-3 text-lg font-semibold text-gray-800'>
                            Statistiques de la période - {stats.companyName}
                        </h3>
                        <div className='grid grid-cols-2 gap-4 md:grid-cols-4'>
                            <div className='text-center'>
                                <div className='text-2xl font-bold text-blue-600'>
                                    {stats.openingValue.toFixed(2)} {stats.currency}
                                </div>
                                <div className='text-sm text-gray-600'>
                                    Ouverture
                                    <br />({stats.firstDate})
                                </div>
                            </div>
                            <div className='text-center'>
                                <div className='text-2xl font-bold text-orange-600'>
                                    {stats.closingValue.toFixed(2)} {stats.currency}
                                </div>
                                <div className='text-sm text-gray-600'>
                                    Clôture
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
                                    {(stats.closingValue - stats.openingValue).toFixed(2)} {stats.currency}
                                </div>
                                <div className='text-sm text-gray-600'>Différence absolue</div>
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
