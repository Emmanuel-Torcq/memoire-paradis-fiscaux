'use client';

import React, { useEffect, useRef, useState } from 'react';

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
            open: number[];
            high: number[];
            low: number[];
            close: number[];
        }>;
    };
}

interface CandlestickChartProps {
    symbol: string;
    chartType: 'line' | 'candlestick';
}

const CandlestickChart: React.FC<CandlestickChartProps> = ({ symbol, chartType }) => {
    const chartRef = useRef<HTMLDivElement>(null);
    const [data, setData] = useState<YahooFinanceData | null>(null);
    const [stats, setStats] = useState<{
        openingValue: number;
        closingValue: number;
        highestValue: number;
        lowestValue: number;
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
            high: number;
            low: number;
            close: number;
            variation: number;
            variationPercent: number;
            amplitude: number;
            candleType: 'bullish' | 'bearish';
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
                    statsData: {
                        openingValue: stats.openingValue,
                        closingValue: stats.closingValue,
                        firstDate: stats.firstDate,
                        lastDate: stats.lastDate,
                        currency: stats.currency
                    }
                },
                {
                    title: `Analyse ${chartType === 'candlestick' ? 'Chandelier' : 'Linéaire'}`,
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
            // Préparer les données OHLC pour Excel
            const excelData = tableData.map((row) => {
                const precision = symbol === '^FCHI' ? 0 : 2;
                return {
                    Date: row.date,
                    [`${symbol === '^FCHI' ? 'Ouverture (indice)' : 'Ouverture'}`]: parseFloat(
                        row.open.toFixed(precision)
                    ),
                    [`${symbol === '^FCHI' ? 'Plus haut (indice)' : 'Plus haut'}`]: parseFloat(
                        row.high.toFixed(precision)
                    ),
                    [`${symbol === '^FCHI' ? 'Plus bas (indice)' : 'Plus bas'}`]: parseFloat(
                        row.low.toFixed(precision)
                    ),
                    [`${symbol === '^FCHI' ? 'Clôture (indice)' : 'Clôture'}`]: parseFloat(
                        row.close.toFixed(precision)
                    ),
                    [`${symbol === '^FCHI' ? 'Variation (points)' : 'Variation'}`]: parseFloat(
                        row.variation.toFixed(precision)
                    ),
                    'Variation %': parseFloat(row.variationPercent.toFixed(2)),
                    [`${symbol === '^FCHI' ? 'Amplitude (points)' : 'Amplitude'}`]: parseFloat(
                        row.amplitude.toFixed(precision)
                    ),
                    'Type de bougie': row.candleType === 'bullish' ? 'Haussier' : 'Baissier',
                    Unité: stats?.currency || 'EUR'
                };
            });

            // Ajouter les statistiques OHLC
            const statsData = stats
                ? [
                      { Statistique: 'Entreprise', Valeur: stats.companyName, Unité: '', Date: '' },
                      { Statistique: 'Symbole', Valeur: symbol, Unité: '', Date: '' },
                      {
                          Statistique: 'Type de graphique',
                          Valeur: chartType === 'candlestick' ? 'Chandelier (OHLC)' : 'Linéaire',
                          Unité: '',
                          Date: ''
                      },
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
                          Statistique: 'Plus haut',
                          Valeur: stats.highestValue.toFixed(symbol === '^FCHI' ? 0 : 2),
                          Unité: stats.currency,
                          Date: ''
                      },
                      {
                          Statistique: 'Plus bas',
                          Valeur: stats.lowestValue.toFixed(symbol === '^FCHI' ? 0 : 2),
                          Unité: stats.currency,
                          Date: ''
                      },
                      {
                          Statistique: 'Variation totale',
                          Valeur: `${(((stats.closingValue - stats.openingValue) / stats.openingValue) * 100).toFixed(2)}%`,
                          Unité: '',
                          Date: ''
                      },
                      {
                          Statistique: `${symbol === '^FCHI' ? 'Amplitude (points)' : 'Amplitude'}`,
                          Valeur: (stats.highestValue - stats.lowestValue).toFixed(symbol === '^FCHI' ? 0 : 2),
                          Unité: stats.currency,
                          Date: ''
                      },
                      {} // Ligne vide pour séparer
                  ]
                : [];

            // Statistiques des bougies
            const candleStats = [
                { Statistique: 'Nombre total de bougies', Valeur: tableData.length, Unité: '', Date: '' },
                {
                    Statistique: 'Bougies haussières',
                    Valeur: tableData.filter((row) => row.candleType === 'bullish').length,
                    Unité: '',
                    Date: ''
                },
                {
                    Statistique: 'Bougies baissières',
                    Valeur: tableData.filter((row) => row.candleType === 'bearish').length,
                    Unité: '',
                    Date: ''
                },
                {
                    Statistique: 'Plus forte hausse',
                    Valeur: `${Math.max(...tableData.map((row) => row.variationPercent)).toFixed(2)}%`,
                    Unité: '',
                    Date: ''
                },
                {
                    Statistique: 'Plus forte baisse',
                    Valeur: `${Math.min(...tableData.map((row) => row.variationPercent)).toFixed(2)}%`,
                    Unité: '',
                    Date: ''
                },
                {
                    Statistique: 'Plus grande amplitude',
                    Valeur: Math.max(...tableData.map((row) => row.amplitude)).toFixed(symbol === '^FCHI' ? 0 : 2),
                    Unité: stats?.currency,
                    Date: ''
                },
                {
                    Statistique: 'Amplitude moyenne',
                    Valeur: (tableData.reduce((sum, row) => sum + row.amplitude, 0) / tableData.length).toFixed(
                        symbol === '^FCHI' ? 0 : 2
                    ),
                    Unité: stats?.currency,
                    Date: ''
                },
                {} // Ligne vide pour séparer
            ];

            // Créer le workbook
            const wb = XLSX.utils.book_new();

            // Feuille 1: Statistiques générales
            if (statsData.length > 0) {
                const statsWs = XLSX.utils.json_to_sheet(statsData);
                XLSX.utils.book_append_sheet(wb, statsWs, 'Statistiques');
            }

            // Feuille 2: Statistiques des bougies
            const candleStatsWs = XLSX.utils.json_to_sheet(candleStats);
            XLSX.utils.book_append_sheet(wb, candleStatsWs, 'Stats Bougies');

            // Feuille 3: Données OHLC détaillées
            const dataWs = XLSX.utils.json_to_sheet(excelData);
            XLSX.utils.book_append_sheet(wb, dataWs, 'Données OHLC');

            // Générer le nom de fichier
            const companyName = stats?.companyName || symbol;
            const chartTypeName = chartType === 'candlestick' ? 'Chandelier' : 'Lineaire';
            const currentDate = new Date().toLocaleDateString('fr-FR').replace(/\//g, '-');
            const fileName = `${companyName}_${symbol}_${chartTypeName}_OHLC_${currentDate}.xlsx`;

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
                    const highValues = quotes.high
                        ? quotes.high.filter((val: number) => val !== null && !isNaN(val))
                        : [];
                    const lowValues = quotes.low ? quotes.low.filter((val: number) => val !== null && !isNaN(val)) : [];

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
                        highestValue: highValues.length > 0 ? Math.max(...highValues) : Math.max(...closeValues),
                        lowestValue: lowValues.length > 0 ? Math.min(...lowValues) : Math.min(...closeValues),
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
            className='cursor-pointer px-3 py-2 text-left text-sm transition-colors select-none hover:bg-gray-100'
            onClick={() => handleSort(column)}>
            <div className='flex items-center gap-1'>
                {children}
                <div className='flex flex-col'>
                    <ChevronUp
                        className={`h-2 w-2 ${
                            sortConfig?.key === column && sortConfig.direction === 'asc'
                                ? 'text-blue-600'
                                : 'text-gray-400'
                        }`}
                    />
                    <ChevronDown
                        className={`-mt-0.5 h-2 w-2 ${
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
                const high = quotes.high ? quotes.high[index] : null;
                const low = quotes.low ? quotes.low[index] : null;

                if (open !== null && close !== null && !isNaN(open) && !isNaN(close)) {
                    return {
                        date: new Date(ts * 1000).toLocaleDateString('fr-FR'),
                        timestamp: ts,
                        open,
                        close,
                        high: high !== null && !isNaN(high) ? high : Math.max(open, close),
                        low: low !== null && !isNaN(low) ? low : Math.min(open, close)
                    };
                }
                return null;
            })
            .filter((item) => item !== null);

        const validDates = validData.map((item) => item!.date);
        const openData = validData.map((item) => item!.open);
        const closeData = validData.map((item) => item!.close);

        // Préparer les données pour le tableau avec toutes les informations OHLC
        const tableDataForState = validData.map((item) => {
            const variation = item!.close - item!.open;
            const variationPercent = (variation / item!.open) * 100;
            const amplitude = item!.high - item!.low;
            const candleType: 'bullish' | 'bearish' = item!.close >= item!.open ? 'bullish' : 'bearish';

            return {
                date: item!.date,
                dateForSort: new Date(item!.timestamp * 1000),
                open: item!.open,
                high: item!.high,
                low: item!.low,
                close: item!.close,
                variation,
                variationPercent,
                amplitude,
                candleType
            };
        });
        setTableData(tableDataForState);

        // Préparer les données pour le graphique en chandelier
        const candlestickData = validData.map((item) => [item!.open, item!.close, item!.low, item!.high]);

        let option;

        if (chartType === 'candlestick') {
            option = {
                title: {
                    text: isCAC40Index
                        ? `📈 ${data.meta.longName || data.meta.shortName || symbol} (Indice Boursier)`
                        : `💰 Graphique en Chandelier: ${data.meta.longName || data.meta.shortName || symbol}`,
                    left: 'center',
                    textStyle: {
                        fontSize: 18,
                        fontWeight: 'bold',
                        color: isCAC40Index ? '#dc2626' : '#1f2937'
                    },
                    subtext: isCAC40Index
                        ? "Évolution de l'indice de référence français (OHLC)"
                        : `Évolution du cours en chandelier (OHLC) - ${currency}`,
                    subtextStyle: {
                        fontSize: 12,
                        color: '#666666'
                    }
                },
                tooltip: {
                    trigger: 'axis',
                    formatter: function (params: any) {
                        const dataIndex = params[0].dataIndex;
                        const item = validData[dataIndex];
                        const unit = isCAC40Index ? 'points' : currency;
                        const precision = isCAC40Index ? 0 : 2;

                        let content = `
                            <div style="padding: 8px;">
                                <div style="font-weight: bold; margin-bottom: 4px;">${item!.date}</div>
                                <div style="color: #1e40af;">Ouverture: ${item!.open.toFixed(precision)} ${unit}</div>
                                <div style="color: #ea580c;">Clôture: ${item!.close.toFixed(precision)} ${unit}</div>
                                <div style="color: #dc2626;">Plus bas: ${item!.low.toFixed(precision)} ${unit}</div>
                                <div style="color: #16a34a;">Plus haut: ${item!.high.toFixed(precision)} ${unit}</div>
                            </div>
                        `;

                        if (isCAC40Index) {
                            content +=
                                '<div style="font-size: 11px; color: #666; margin-top: 4px;">📊 Indice de référence des 40 plus grandes capitalisations françaises</div>';
                        }

                        return content;
                    }
                },
                grid: {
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
                        name: isCAC40Index ? 'Indice CAC 40' : 'Cours',
                        type: 'candlestick',
                        data: candlestickData,
                        itemStyle: {
                            color: isCAC40Index ? '#dc2626' : '#00da3c', // Couleur pour les bougies haussières
                            color0: isCAC40Index ? '#b91c1c' : '#ec0000', // Couleur pour les bougies baissières
                            borderColor: isCAC40Index ? '#dc2626' : '#00da3c',
                            borderColor0: isCAC40Index ? '#b91c1c' : '#ec0000'
                        }
                    }
                ]
            };
        } else {
            // Graphique en lignes (comme l'original)
            option = {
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
                            const label = isCAC40Index
                                ? param.seriesName.includes('ouverture')
                                    ? "Valeur d'ouverture (indice)"
                                    : 'Valeur de clôture (indice)'
                                : param.seriesName;
                            const unit = isCAC40Index ? 'points' : currency;
                            const precision = isCAC40Index ? 0 : 2;
                            content += `${label}: <strong>${param.value.toFixed(precision)} ${unit}</strong><br/>`;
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
        }

        chart.setOption(option);

        return () => chart.dispose();
    }, [data, symbol, chartType]);

    // Gestion des états de chargement et d'erreur
    if (loading) {
        return (
            <div className='flex min-h-[400px] items-center justify-center'>
                <div className='text-lg'>Chargement des données pour {symbol}...</div>
            </div>
        );
    }

    if (error) {
        return (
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
        );
    }

    return (
        <div className='w-full'>
            {/* Statistiques */}
            {stats && (
                <div className='mb-6 rounded-lg bg-gray-50 p-4 shadow-sm'>
                    <h3 className='mb-3 text-lg font-semibold text-gray-800'>
                        {symbol === '^FCHI'
                            ? `📊 Statistiques de l'indice - ${stats.companyName}`
                            : `Statistiques de la période - ${stats.companyName}`}
                    </h3>
                    <div className='grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6'>
                        <div className='text-center'>
                            <div
                                className={`text-xl font-bold ${symbol === '^FCHI' ? 'text-red-600' : 'text-blue-600'}`}>
                                {stats.openingValue.toFixed(symbol === '^FCHI' ? 0 : 2)} {stats.currency}
                            </div>
                            <div className='text-sm text-gray-600'>
                                {symbol === '^FCHI' ? 'Ouverture (indice)' : 'Ouverture'}
                                <br />({stats.firstDate})
                            </div>
                        </div>
                        <div className='text-center'>
                            <div
                                className={`text-xl font-bold ${symbol === '^FCHI' ? 'text-red-800' : 'text-orange-600'}`}>
                                {stats.closingValue.toFixed(symbol === '^FCHI' ? 0 : 2)} {stats.currency}
                            </div>
                            <div className='text-sm text-gray-600'>
                                {symbol === '^FCHI' ? 'Clôture (indice)' : 'Clôture'}
                                <br />({stats.lastDate})
                            </div>
                        </div>
                        <div className='text-center'>
                            <div className='text-xl font-bold text-green-600'>
                                {stats.highestValue.toFixed(symbol === '^FCHI' ? 0 : 2)} {stats.currency}
                            </div>
                            <div className='text-sm text-gray-600'>Plus haut</div>
                        </div>
                        <div className='text-center'>
                            <div className='text-xl font-bold text-red-600'>
                                {stats.lowestValue.toFixed(symbol === '^FCHI' ? 0 : 2)} {stats.currency}
                            </div>
                            <div className='text-sm text-gray-600'>Plus bas</div>
                        </div>
                        <div className='text-center'>
                            <div className='text-xl font-bold text-purple-600'>
                                {(((stats.closingValue - stats.openingValue) / stats.openingValue) * 100).toFixed(2)}%
                            </div>
                            <div className='text-sm text-gray-600'>Variation totale</div>
                        </div>
                        <div className='text-center'>
                            <div className='text-xl font-bold text-indigo-600'>
                                {(stats.highestValue - stats.lowestValue).toFixed(symbol === '^FCHI' ? 0 : 2)}{' '}
                                {stats.currency}
                            </div>
                            <div className='text-sm text-gray-600'>
                                {symbol === '^FCHI' ? 'Amplitude (points)' : 'Amplitude'}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Boutons d'export PDF et d'affichage du tableau */}
            <div className='mb-4 flex justify-center gap-4'>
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
                    disabled={loading || !!error}
                    className='flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 font-medium text-white shadow-md transition-colors hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50'>
                    <FileSpreadsheet className='h-4 w-4' />
                    Exporter en Excel
                </button>

                <button
                    onClick={() => setShowTable(!showTable)}
                    className='flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-medium text-white shadow-md transition-colors hover:bg-blue-700'>
                    📊 {showTable ? 'Masquer' : 'Afficher'} le tableau OHLC
                </button>
            </div>

            {/* Graphique */}
            <div ref={chartRef} style={{ width: '100%', height: '600px' }} />

            {/* Tableau des données OHLC */}
            {showTable && tableData.length > 0 && (
                <div className='mt-8'>
                    <div className='mb-4 flex items-center justify-between'>
                        <h3 className='text-lg font-semibold text-gray-800'>
                            📊 Données OHLC détaillées ({tableData.length} bougies)
                        </h3>
                        <div className='text-sm text-gray-600'>Cliquez sur les en-têtes pour trier</div>
                    </div>

                    <div className='overflow-x-auto rounded-lg border border-gray-200 shadow-sm'>
                        <table className='min-w-full bg-white text-sm'>
                            <thead className='border-b border-gray-200 bg-gray-50'>
                                <tr>
                                    <SortableHeader column='dateForSort'>Date</SortableHeader>
                                    <SortableHeader column='open'>
                                        {symbol === '^FCHI' ? 'Ouverture (indice)' : 'Ouverture'}
                                    </SortableHeader>
                                    <SortableHeader column='high'>
                                        {symbol === '^FCHI' ? 'Plus haut (indice)' : 'Plus haut'}
                                    </SortableHeader>
                                    <SortableHeader column='low'>
                                        {symbol === '^FCHI' ? 'Plus bas (indice)' : 'Plus bas'}
                                    </SortableHeader>
                                    <SortableHeader column='close'>
                                        {symbol === '^FCHI' ? 'Clôture (indice)' : 'Clôture'}
                                    </SortableHeader>
                                    <SortableHeader column='variation'>
                                        {symbol === '^FCHI' ? 'Variation (points)' : 'Variation'}
                                    </SortableHeader>
                                    <SortableHeader column='variationPercent'>Variation %</SortableHeader>
                                    <SortableHeader column='amplitude'>
                                        {symbol === '^FCHI' ? 'Amplitude (points)' : 'Amplitude'}
                                    </SortableHeader>
                                    <SortableHeader column='candleType'>Type</SortableHeader>
                                </tr>
                            </thead>
                            <tbody className='divide-y divide-gray-200'>
                                {sortedTableData.map((row, index) => {
                                    const precision = symbol === '^FCHI' ? 0 : 2;
                                    const isPositive = row.variation >= 0;

                                    return (
                                        <tr key={index} className='transition-colors hover:bg-gray-50'>
                                            <td className='px-3 py-2 text-sm font-medium text-gray-900'>{row.date}</td>
                                            <td className='px-3 py-2 text-sm text-gray-700'>
                                                {row.open.toFixed(precision)} {stats?.currency}
                                            </td>
                                            <td className='px-3 py-2 text-sm font-medium text-green-600'>
                                                {row.high.toFixed(precision)} {stats?.currency}
                                            </td>
                                            <td className='px-3 py-2 text-sm font-medium text-red-600'>
                                                {row.low.toFixed(precision)} {stats?.currency}
                                            </td>
                                            <td className='px-3 py-2 text-sm font-medium text-gray-700'>
                                                {row.close.toFixed(precision)} {stats?.currency}
                                            </td>
                                            <td
                                                className={`px-3 py-2 text-sm font-medium ${
                                                    isPositive ? 'text-green-600' : 'text-red-600'
                                                }`}>
                                                {isPositive ? '+' : ''}
                                                {row.variation.toFixed(precision)} {stats?.currency}
                                            </td>
                                            <td
                                                className={`px-3 py-2 text-sm font-medium ${
                                                    isPositive ? 'text-green-600' : 'text-red-600'
                                                }`}>
                                                {isPositive ? '+' : ''}
                                                {row.variationPercent.toFixed(2)}%
                                            </td>
                                            <td className='px-3 py-2 text-sm font-medium text-purple-600'>
                                                {row.amplitude.toFixed(precision)} {stats?.currency}
                                            </td>
                                            <td className='px-3 py-2 text-sm'>
                                                <span
                                                    className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                                                        row.candleType === 'bullish'
                                                            ? 'bg-green-100 text-green-800'
                                                            : 'bg-red-100 text-red-800'
                                                    }`}>
                                                    {row.candleType === 'bullish' ? '📈 Haussier' : '📉 Baissier'}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Résumé du tableau OHLC */}
                    <div className='mt-4 grid grid-cols-2 gap-4 rounded-lg bg-gray-50 p-4 md:grid-cols-6'>
                        <div className='text-center'>
                            <div className='text-lg font-semibold text-green-600'>
                                {tableData.filter((row) => row.candleType === 'bullish').length}
                            </div>
                            <div className='text-xs text-gray-600'>Bougies haussières</div>
                        </div>
                        <div className='text-center'>
                            <div className='text-lg font-semibold text-red-600'>
                                {tableData.filter((row) => row.candleType === 'bearish').length}
                            </div>
                            <div className='text-xs text-gray-600'>Bougies baissières</div>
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
                        <div className='text-center'>
                            <div className='text-lg font-semibold text-purple-600'>
                                {Math.max(...tableData.map((row) => row.amplitude)).toFixed(symbol === '^FCHI' ? 0 : 2)}{' '}
                                {stats?.currency}
                            </div>
                            <div className='text-xs text-gray-600'>Plus grande amplitude</div>
                        </div>
                        <div className='text-center'>
                            <div className='text-lg font-semibold text-blue-600'>
                                {(tableData.reduce((sum, row) => sum + row.amplitude, 0) / tableData.length).toFixed(
                                    symbol === '^FCHI' ? 0 : 2
                                )}{' '}
                                {stats?.currency}
                            </div>
                            <div className='text-xs text-gray-600'>Amplitude moyenne</div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CandlestickChart;
