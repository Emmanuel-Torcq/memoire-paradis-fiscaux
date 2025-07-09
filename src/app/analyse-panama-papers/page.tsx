'use client';

import React, { useEffect, useRef, useState } from 'react';

import { usePageMetadata } from '@/hooks/usePageMetadata';

import * as echarts from 'echarts';
import { FileSpreadsheet } from 'lucide-react';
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

// Chargement des données depuis le fichier JSON
const loadSocietesData = async (): Promise<Societe[]> => {
    try {
        const response = await fetch('/societes.json');
        if (!response.ok) throw new Error('Failed to load societes data');
        return await response.json();
    } catch (error) {
        console.error('Error loading societes data:', error);
        return [];
    }
};

// Fonction pour extraire les entreprises par catégorie
const getSocietesParCategorie = (societes: Societe[]) => {
    const exposedCompanies = societes
        .filter((s) => s.panamaPapers && s.type !== 'indice')
        .map((s) => ({ symbol: s.symbole, name: s.nom, secteur: s.secteur }));

    const nonExposedCompanies = societes
        .filter((s) => !s.panamaPapers && s.type !== 'indice')
        .map((s) => ({ symbol: s.symbole, name: s.nom, secteur: s.secteur }));

    return { exposedCompanies, nonExposedCompanies };
};

// Variables globales pour les listes de sociétés (seront mises à jour de manière asynchrone)
let EXPOSED_COMPANIES: { symbol: string; name: string; secteur?: string }[] = [];
let NON_EXPOSED_COMPANIES: { symbol: string; name: string; secteur?: string }[] = [];

// Date du scandale Panama Papers
const PANAMA_PAPERS_DATE = '2016-04-03';

interface StockData {
    timestamp: number[];
    close: number[];
    volume?: number[];
    symbol: string;
    name: string;
}

export default function AnalysePanamaPagersPage() {
    // Métadonnées de la page
    usePageMetadata(
        'Analyse Panama Papers - Impact Boursier | Mémoire Paradis Fiscaux',
        "Analyse comparative détaillée de l'impact du scandale des Panama Papers (avril 2016) sur les cours de bourse des entreprises françaises exposées vs non exposées. Étude quantitative avec données historiques, graphiques interactifs et export Excel.",
        [
            'Panama Papers',
            'scandales financiers',
            'paradis fiscaux',
            'analyse boursière',
            'impact économique',
            'cours de bourse',
            'entreprises françaises',
            'CAC 40',
            'BNP Paribas',
            'Société Générale',
            'Crédit Agricole',
            'évasion fiscale',
            'finance',
            'économie',
            'marchés financiers',
            'analyse quantitative',
            'données historiques',
            'mémoire finance',
            'étude empirique'
        ]
    );

    // États pour les listes de sociétés
    const [societes, setSocietes] = useState<Societe[]>([]);
    const [exposedCompaniesList, setExposedCompaniesList] = useState<
        { symbol: string; name: string; secteur?: string }[]
    >([]);
    const [nonExposedCompaniesList, setNonExposedCompaniesList] = useState<
        { symbol: string; name: string; secteur?: string }[]
    >([]);
    const [exposedCompanies, setExposedCompanies] = useState<string[]>([]);
    const [nonExposedCompanies, setNonExposedCompanies] = useState<string[]>([]);
    const [benchmark, setBenchmark] = useState<string>('^FCHI');
    const [timeWindow, setTimeWindow] = useState<string>('6months');
    const [stockData, setStockData] = useState<{ [key: string]: StockData }>({});
    const [loading, setLoading] = useState(false);

    // Chargement initial des données des sociétés
    useEffect(() => {
        const initializeSocietes = async () => {
            const societesData = await loadSocietesData();
            setSocietes(societesData);

            const { exposedCompanies, nonExposedCompanies } = getSocietesParCategorie(societesData);

            // Mise à jour des listes dans les états
            setExposedCompaniesList(exposedCompanies);
            setNonExposedCompaniesList(nonExposedCompanies);

            // Mise à jour des variables globales (pour compatibilité avec getCompanyName)
            EXPOSED_COMPANIES = exposedCompanies;
            NON_EXPOSED_COMPANIES = nonExposedCompanies;

            // Sélection par défaut des premières sociétés de chaque catégorie
            setExposedCompanies(exposedCompanies.slice(0, 3).map((c) => c.symbol));
            setNonExposedCompanies(nonExposedCompanies.slice(0, 3).map((c) => c.symbol));
        };

        initializeSocietes();
    }, []);

    // Refs pour les graphiques
    const timelineChartRef = useRef<HTMLDivElement>(null);
    const variationChartRef = useRef<HTMLDivElement>(null);
    const volumeChartRef = useRef<HTMLDivElement>(null);
    const boxplotChartRef = useRef<HTMLDivElement>(null);

    // Chargement des données
    useEffect(() => {
        loadStockData();
    }, [exposedCompanies, nonExposedCompanies, benchmark]);

    // Mise à jour des graphiques quand les données changent
    useEffect(() => {
        if (Object.keys(stockData).length > 0) {
            renderTimelineChart();
            renderVariationChart();
            renderVolumeChart();
            renderBoxplotChart();
        }
    }, [stockData, exposedCompanies, nonExposedCompanies, timeWindow]);

    const loadStockData = async () => {
        setLoading(true);
        try {
            const allSymbols = [...exposedCompanies, ...nonExposedCompanies, benchmark];
            const dataPromises = allSymbols.map(async (symbol) => {
                try {
                    const response = await fetch(`/cours-de-bourse-data/${symbol}.json`);
                    if (!response.ok) throw new Error(`Failed to load ${symbol}`);
                    const data = await response.json();

                    const result = data.chart?.result?.[0];
                    if (!result) throw new Error(`No data for ${symbol}`);

                    const timestamps = result.timestamp || [];
                    const quotes = result.indicators?.quote?.[0] || {};
                    const closes = quotes.close || [];
                    const volumes = quotes.volume || [];

                    return {
                        symbol,
                        data: {
                            timestamp: timestamps,
                            close: closes,
                            volume: volumes,
                            symbol,
                            name: getCompanyName(symbol)
                        }
                    };
                } catch (error) {
                    console.error(`Error loading data for ${symbol}:`, error);
                    return null;
                }
            });

            const results = await Promise.all(dataPromises);
            const newStockData: { [key: string]: StockData } = {};

            results.forEach((result) => {
                if (result) {
                    newStockData[result.symbol] = result.data;
                }
            });

            setStockData(newStockData);
        } catch (error) {
            console.error('Error loading stock data:', error);
        } finally {
            setLoading(false);
        }
    };

    const getCompanyName = (symbol: string): string => {
        if (symbol === '^FCHI') return 'CAC 40';

        const company = [...EXPOSED_COMPANIES, ...NON_EXPOSED_COMPANIES].find((c) => c.symbol === symbol);
        return company?.name || symbol;
    };

    const handleExposedCompanyChange = (symbol: string, checked: boolean) => {
        if (checked) {
            setExposedCompanies((prev) => [...prev, symbol]);
        } else {
            setExposedCompanies((prev) => prev.filter((s) => s !== symbol));
        }
    };

    const handleNonExposedCompanyChange = (symbol: string, checked: boolean) => {
        if (checked) {
            setNonExposedCompanies((prev) => [...prev, symbol]);
        } else {
            setNonExposedCompanies((prev) => prev.filter((s) => s !== symbol));
        }
    };

    // Fonction pour calculer la fenêtre temporelle
    const getTimeWindow = () => {
        const panamaDate = new Date(PANAMA_PAPERS_DATE);
        const endDate = new Date(panamaDate);

        let startDate = new Date(panamaDate);
        switch (timeWindow) {
            case '3months':
                startDate.setMonth(startDate.getMonth() - 3);
                endDate.setMonth(endDate.getMonth() + 3);
                break;
            case '6months':
                startDate.setMonth(startDate.getMonth() - 6);
                endDate.setMonth(endDate.getMonth() + 6);
                break;
            case '1year':
                startDate.setFullYear(startDate.getFullYear() - 1);
                endDate.setFullYear(endDate.getFullYear() + 1);
                break;
            case '2years':
                startDate.setFullYear(startDate.getFullYear() - 2);
                endDate.setFullYear(endDate.getFullYear() + 2);
                break;
        }

        return { startDate, endDate, panamaDate };
    };

    // Fonction pour filtrer les données par période
    const filterDataByTimeWindow = (data: StockData) => {
        const { startDate, endDate } = getTimeWindow();
        const startTimestamp = startDate.getTime() / 1000;
        const endTimestamp = endDate.getTime() / 1000;

        const filteredIndices = data.timestamp
            .map((ts, index) => ({ ts, index }))
            .filter((item) => item.ts >= startTimestamp && item.ts <= endTimestamp)
            .map((item) => item.index);

        return {
            timestamp: filteredIndices.map((i) => data.timestamp[i]),
            close: filteredIndices.map((i) => data.close[i]),
            volume: filteredIndices.map((i) => data.volume?.[i] || 0)
        };
    };

    // Graphique timeline avec repère Panama Papers
    const renderTimelineChart = () => {
        if (!timelineChartRef.current) return;

        const chart = echarts.init(timelineChartRef.current);
        const { panamaDate } = getTimeWindow();

        const series: any[] = [];
        const colors = ['#ff4444', '#ff8888', '#44ff44', '#88ff88', '#4444ff'];
        let colorIndex = 0;

        // Ajouter les entreprises exposées
        exposedCompanies.forEach((symbol) => {
            if (stockData[symbol]) {
                const data = filterDataByTimeWindow(stockData[symbol]);
                const chartData = data.timestamp.map((ts, i) => [new Date(ts * 1000), data.close[i]]);

                series.push({
                    name: `${getCompanyName(symbol)} (Exposée)`,
                    type: 'line',
                    data: chartData,
                    lineStyle: { color: colors[colorIndex % colors.length], width: 2 },
                    itemStyle: { color: colors[colorIndex % colors.length] }
                });
                colorIndex++;
            }
        });

        // Ajouter les entreprises non exposées
        nonExposedCompanies.forEach((symbol) => {
            if (stockData[symbol]) {
                const data = filterDataByTimeWindow(stockData[symbol]);
                const chartData = data.timestamp.map((ts, i) => [new Date(ts * 1000), data.close[i]]);

                series.push({
                    name: `${getCompanyName(symbol)} (Contrôle)`,
                    type: 'line',
                    data: chartData,
                    lineStyle: { color: colors[colorIndex % colors.length], width: 2, type: 'dashed' },
                    itemStyle: { color: colors[colorIndex % colors.length] }
                });
                colorIndex++;
            }
        });

        // Ajouter le benchmark
        if (stockData[benchmark]) {
            const data = filterDataByTimeWindow(stockData[benchmark]);
            const chartData = data.timestamp.map((ts, i) => [new Date(ts * 1000), data.close[i]]);

            series.push({
                name: getCompanyName(benchmark),
                type: 'line',
                data: chartData,
                lineStyle: { color: '#000000', width: 3 },
                itemStyle: { color: '#000000' }
            });
        }

        const option = {
            title: {
                text: 'Évolution des cours autour des Panama Papers',
                subtext: 'Ligne verticale = 3 avril 2016 (révélation du scandale)',
                left: 'center',
                top: 20
            },
            legend: {
                top: 60,
                type: 'scroll'
            },
            grid: {
                left: '3%',
                right: '4%',
                bottom: '3%',
                top: 120,
                containLabel: true
            },
            xAxis: {
                type: 'time',
                splitLine: { show: false }
            },
            yAxis: [
                {
                    type: 'value',
                    name: 'Cours (€)',
                    position: 'left',
                    splitLine: { show: true }
                }
            ],
            series: [
                ...series,
                // Série invisible pour la ligne verticale Panama Papers
                {
                    name: 'Panama Papers',
                    type: 'line',
                    data: [
                        [panamaDate, 0],
                        [panamaDate, 1000]
                    ],
                    showSymbol: false,
                    lineStyle: { color: 'transparent' },
                    markLine: {
                        data: [
                            {
                                xAxis: panamaDate,
                                name: 'Panama Papers',
                                label: {
                                    formatter: 'Panama Papers\n(3 avril 2016)',
                                    position: 'insideEndTop',
                                    color: '#ff0000',
                                    fontWeight: 'bold'
                                },
                                lineStyle: {
                                    color: '#ff0000',
                                    width: 2,
                                    type: 'dashed'
                                }
                            }
                        ],
                        symbol: 'none'
                    }
                }
            ],
            tooltip: {
                trigger: 'axis',
                formatter: function (params: any) {
                    let tooltip = `<strong>${new Date(params[0].value[0]).toLocaleDateString('fr-FR')}</strong><br/>`;
                    params.forEach((param: any) => {
                        if (param.seriesName !== 'Panama Papers') {
                            const value =
                                benchmark === '^FCHI' && param.seriesName.includes('CAC')
                                    ? param.value[1].toFixed(0)
                                    : param.value[1].toFixed(2);
                            const unit = benchmark === '^FCHI' && param.seriesName.includes('CAC') ? ' pts' : ' €';
                            tooltip += `${param.marker} ${param.seriesName}: ${value}${unit}<br/>`;
                        }
                    });
                    return tooltip;
                }
            }
        };

        chart.setOption(option);
    };

    // Graphique des variations
    const renderVariationChart = () => {
        if (!variationChartRef.current) return;

        const chart = echarts.init(variationChartRef.current);
        const { panamaDate } = getTimeWindow();
        const panamaTimestamp = panamaDate.getTime() / 1000;

        const calculateVariation = (data: StockData, days: number) => {
            const panamaIndex = data.timestamp.findIndex((ts) => ts >= panamaTimestamp);
            if (panamaIndex === -1) return 0;

            const beforeIndex = Math.max(0, panamaIndex - 1);
            const afterIndex = Math.min(data.close.length - 1, panamaIndex + days);

            const beforePrice = data.close[beforeIndex];
            const afterPrice = data.close[afterIndex];

            return beforePrice ? ((afterPrice - beforePrice) / beforePrice) * 100 : 0;
        };

        const periods = [
            { name: 'J+1', days: 1 },
            { name: '+1 semaine', days: 7 },
            { name: '+1 mois', days: 30 },
            { name: '+3 mois', days: 90 }
        ];

        const exposedData = periods.map((period) => {
            const variations = exposedCompanies.map((symbol) =>
                stockData[symbol] ? calculateVariation(stockData[symbol], period.days) : 0
            );
            return variations.reduce((a, b) => a + b, 0) / variations.length;
        });

        const nonExposedData = periods.map((period) => {
            const variations = nonExposedCompanies.map((symbol) =>
                stockData[symbol] ? calculateVariation(stockData[symbol], period.days) : 0
            );
            return variations.reduce((a, b) => a + b, 0) / variations.length;
        });

        const option = {
            title: {
                text: 'Variations moyennes post-Panama Papers',
                subtext: 'Comparaison entreprises exposées vs non exposées',
                left: 'center',
                top: 20
            },
            legend: {
                top: 60
            },
            grid: {
                left: '3%',
                right: '4%',
                bottom: '3%',
                top: 120,
                containLabel: true
            },
            xAxis: {
                type: 'category',
                data: periods.map((p) => p.name)
            },
            yAxis: {
                type: 'value',
                name: 'Variation (%)',
                axisLabel: {
                    formatter: '{value}%'
                }
            },
            series: [
                {
                    name: 'Entreprises exposées',
                    type: 'bar',
                    data: exposedData,
                    itemStyle: { color: '#ff4444' }
                },
                {
                    name: 'Entreprises de contrôle',
                    type: 'bar',
                    data: nonExposedData,
                    itemStyle: { color: '#44ff44' }
                }
            ],
            tooltip: {
                trigger: 'axis',
                formatter: function (params: any) {
                    let tooltip = `<strong>${params[0].name}</strong><br/>`;
                    params.forEach((param: any) => {
                        tooltip += `${param.marker} ${param.seriesName}: ${param.value.toFixed(2)}%<br/>`;
                    });
                    return tooltip;
                }
            }
        };

        chart.setOption(option);
    };

    // Graphique des volumes
    const renderVolumeChart = () => {
        if (!volumeChartRef.current) return;

        const chart = echarts.init(volumeChartRef.current);

        const series: any[] = [];
        const colors = ['#ff4444', '#ff8888', '#44ff44', '#88ff88'];
        let colorIndex = 0;

        [...exposedCompanies, ...nonExposedCompanies].forEach((symbol) => {
            if (stockData[symbol] && stockData[symbol].volume) {
                const data = filterDataByTimeWindow(stockData[symbol]);
                const chartData = data.timestamp.map((ts, i) => [new Date(ts * 1000), data.volume[i] || 0]);

                const isExposed = exposedCompanies.includes(symbol);

                series.push({
                    name: `${getCompanyName(symbol)} ${isExposed ? '(Exposée)' : '(Contrôle)'}`,
                    type: 'bar',
                    data: chartData,
                    itemStyle: {
                        color: colors[colorIndex % colors.length],
                        opacity: isExposed ? 0.8 : 0.5
                    }
                });
                colorIndex++;
            }
        });

        const option = {
            title: {
                text: "Volumes d'échange autour des Panama Papers",
                subtext: "Détection des pics d'activité",
                left: 'center',
                top: 20
            },
            legend: {
                top: 60,
                type: 'scroll'
            },
            grid: {
                left: '3%',
                right: '4%',
                bottom: '3%',
                top: 120,
                containLabel: true
            },
            xAxis: {
                type: 'time'
            },
            yAxis: {
                type: 'value',
                name: 'Volume',
                axisLabel: {
                    formatter: function (value: number) {
                        if (value >= 1000000) return (value / 1000000).toFixed(1) + 'M';
                        if (value >= 1000) return (value / 1000).toFixed(0) + 'K';
                        return value.toString();
                    }
                }
            },
            series,
            tooltip: {
                trigger: 'axis',
                formatter: function (params: any) {
                    let tooltip = `<strong>${new Date(params[0].value[0]).toLocaleDateString('fr-FR')}</strong><br/>`;
                    params.forEach((param: any) => {
                        const volume = param.value[1];
                        const formattedVolume =
                            volume >= 1000000
                                ? `${(volume / 1000000).toFixed(2)}M`
                                : volume >= 1000
                                  ? `${(volume / 1000).toFixed(0)}K`
                                  : volume.toString();
                        tooltip += `${param.marker} ${param.seriesName}: ${formattedVolume}<br/>`;
                    });
                    return tooltip;
                }
            }
        };

        chart.setOption(option);
    };

    // Boxplot des rendements
    const renderBoxplotChart = () => {
        if (!boxplotChartRef.current) return;

        const chart = echarts.init(boxplotChartRef.current);

        // Calculer les rendements avant/après pour chaque groupe
        const calculateReturns = (symbols: string[], period: 'before' | 'after') => {
            const allReturns: number[] = [];

            symbols.forEach((symbol) => {
                if (stockData[symbol]) {
                    const data = stockData[symbol];
                    const panamaTimestamp = new Date(PANAMA_PAPERS_DATE).getTime() / 1000;
                    const panamaIndex = data.timestamp.findIndex((ts) => ts >= panamaTimestamp);

                    if (panamaIndex > 30) {
                        const startIndex = period === 'before' ? Math.max(0, panamaIndex - 30) : panamaIndex;
                        const endIndex =
                            period === 'before' ? panamaIndex : Math.min(data.close.length - 1, panamaIndex + 30);

                        for (let i = startIndex + 1; i <= endIndex; i++) {
                            if (data.close[i] && data.close[i - 1]) {
                                const dailyReturn = ((data.close[i] - data.close[i - 1]) / data.close[i - 1]) * 100;
                                allReturns.push(dailyReturn);
                            }
                        }
                    }
                }
            });

            return allReturns.sort((a, b) => a - b);
        };

        const exposedBefore = calculateReturns(exposedCompanies, 'before');
        const exposedAfter = calculateReturns(exposedCompanies, 'after');
        const nonExposedBefore = calculateReturns(nonExposedCompanies, 'before');
        const nonExposedAfter = calculateReturns(nonExposedCompanies, 'after');

        // Fonction pour calculer les quartiles
        const calculateBoxplotData = (data: number[]) => {
            if (data.length === 0) return [0, 0, 0, 0, 0];

            const q1Index = Math.floor(data.length * 0.25);
            const q2Index = Math.floor(data.length * 0.5);
            const q3Index = Math.floor(data.length * 0.75);

            return [
                data[0], // min
                data[q1Index], // Q1
                data[q2Index], // median
                data[q3Index], // Q3
                data[data.length - 1] // max
            ];
        };

        const boxplotData = [
            calculateBoxplotData(exposedBefore),
            calculateBoxplotData(exposedAfter),
            calculateBoxplotData(nonExposedBefore),
            calculateBoxplotData(nonExposedAfter)
        ];

        const option = {
            title: {
                text: 'Distribution des rendements quotidiens',
                subtext: 'Comparaison 30 jours avant/après les Panama Papers',
                left: 'center',
                top: 20
            },
            grid: {
                left: '10%',
                right: '10%',
                bottom: '15%',
                top: 120
            },
            xAxis: {
                type: 'category',
                data: ['Exposées\n(Avant)', 'Exposées\n(Après)', 'Contrôle\n(Avant)', 'Contrôle\n(Après)'],
                boundaryGap: true,
                nameGap: 30,
                splitArea: { show: false },
                splitLine: { show: false }
            },
            yAxis: {
                type: 'value',
                name: 'Rendement quotidien (%)',
                splitArea: { show: true }
            },
            series: [
                {
                    name: 'boxplot',
                    type: 'boxplot',
                    data: boxplotData,
                    itemStyle: {
                        borderColor: '#333',
                        borderWidth: 1,
                        color: 'rgba(123, 123, 123, 0.3)'
                    }
                }
            ],
            tooltip: {
                formatter: function (param: any) {
                    const data = param.data;
                    return `
            <strong>${param.name}</strong><br/>
            Max: ${data[4].toFixed(2)}%<br/>
            Q3: ${data[3].toFixed(2)}%<br/>
            Médiane: ${data[2].toFixed(2)}%<br/>
            Q1: ${data[1].toFixed(2)}%<br/>
            Min: ${data[0].toFixed(2)}%
          `;
                }
            }
        };

        chart.setOption(option);
    };

    // Calculer les statistiques d'impact
    const calculateImpactStats = () => {
        if (Object.keys(stockData).length === 0) return null;

        const panamaTimestamp = new Date(PANAMA_PAPERS_DATE).getTime() / 1000;

        const getImpactForCompanies = (companies: string[]) => {
            const impacts = companies
                .map((symbol) => {
                    if (!stockData[symbol]) return 0;

                    const data = stockData[symbol];
                    const panamaIndex = data.timestamp.findIndex((ts) => ts >= panamaTimestamp);

                    if (panamaIndex > 5 && panamaIndex < data.close.length - 5) {
                        const beforePrice = data.close[panamaIndex - 1];
                        const afterPrice = data.close[panamaIndex + 5]; // 5 jours après

                        return beforePrice ? ((afterPrice - beforePrice) / beforePrice) * 100 : 0;
                    }
                    return 0;
                })
                .filter((impact) => impact !== 0);

            return impacts.length > 0 ? impacts.reduce((sum, impact) => sum + impact, 0) / impacts.length : 0;
        };

        const exposedImpact = getImpactForCompanies(exposedCompanies);
        const nonExposedImpact = getImpactForCompanies(nonExposedCompanies);

        return {
            exposedImpact,
            nonExposedImpact,
            difference: exposedImpact - nonExposedImpact
        };
    };

    // Fonction pour exporter en Excel
    const handleExportExcel = () => {
        if (Object.keys(stockData).length === 0) {
            alert('Aucune donnée à exporter');
            return;
        }

        try {
            const impactStats = calculateImpactStats();
            const { startDate, endDate, panamaDate } = getTimeWindow();

            // Feuille 1: Résumé de l'analyse
            const summaryData = [
                { Paramètre: 'Date du scandale Panama Papers', Valeur: PANAMA_PAPERS_DATE },
                { Paramètre: "Période d'analyse", Valeur: timeWindow },
                { Paramètre: 'Date de début', Valeur: startDate.toLocaleDateString('fr-FR') },
                { Paramètre: 'Date de fin', Valeur: endDate.toLocaleDateString('fr-FR') },
                { Paramètre: 'Benchmark', Valeur: benchmark },
                {},
                { Paramètre: 'Entreprises exposées analysées', Valeur: exposedCompanies.join(', ') },
                { Paramètre: 'Entreprises de contrôle analysées', Valeur: nonExposedCompanies.join(', ') },
                {},
                ...(impactStats
                    ? [
                          {
                              Paramètre: 'Impact moyen entreprises exposées',
                              Valeur: `${impactStats.exposedImpact.toFixed(2)}%`
                          },
                          {
                              Paramètre: 'Impact moyen entreprises de contrôle',
                              Valeur: `${impactStats.nonExposedImpact.toFixed(2)}%`
                          },
                          {
                              Paramètre: 'Différence (Exposées - Contrôle)',
                              Valeur: `${impactStats.difference.toFixed(2)}%`
                          },
                          {
                              Paramètre: 'Interprétation',
                              Valeur:
                                  impactStats.difference < 0
                                      ? 'Les entreprises exposées ont été plus impactées'
                                      : 'Les entreprises exposées ont été moins impactées'
                          }
                      ]
                    : [])
            ];

            // Feuille 2: Données détaillées par entreprise
            const detailedData: any[] = [];

            [...exposedCompanies, ...nonExposedCompanies].forEach((symbol) => {
                if (stockData[symbol]) {
                    const data = filterDataByTimeWindow(stockData[symbol]);
                    const companyName = getCompanyName(symbol);
                    const isExposed = exposedCompanies.includes(symbol);

                    data.timestamp.forEach((ts, index) => {
                        const date = new Date(ts * 1000).toLocaleDateString('fr-FR');
                        const price = data.close[index];
                        const volume = data.volume[index] || 0;

                        // Calculer les variations par rapport au jour précédent
                        const previousPrice = index > 0 ? data.close[index - 1] : null;
                        const dailyVariation = previousPrice ? ((price - previousPrice) / previousPrice) * 100 : 0;

                        detailedData.push({
                            Date: date,
                            Entreprise: companyName,
                            Symbole: symbol,
                            Type: isExposed ? 'Exposée' : 'Contrôle',
                            'Prix de clôture': price ? price.toFixed(2) : 'N/A',
                            Volume: volume,
                            'Variation quotidienne (%)': previousPrice ? dailyVariation.toFixed(2) : 'N/A',
                            'Jours depuis Panama Papers': Math.floor(
                                (ts - new Date(PANAMA_PAPERS_DATE).getTime() / 1000) / (24 * 3600)
                            )
                        });
                    });
                }
            });

            // Feuille 3: Analyse comparative autour du scandale
            const impactAnalysisData: any[] = [];
            const panamaTimestamp = new Date(PANAMA_PAPERS_DATE).getTime() / 1000;

            [...exposedCompanies, ...nonExposedCompanies].forEach((symbol) => {
                if (stockData[symbol]) {
                    const data = stockData[symbol];
                    const companyName = getCompanyName(symbol);
                    const isExposed = exposedCompanies.includes(symbol);

                    const panamaIndex = data.timestamp.findIndex((ts) => ts >= panamaTimestamp);

                    if (panamaIndex > 5 && panamaIndex < data.close.length - 5) {
                        const beforePrice = data.close[panamaIndex - 1];
                        const day1Price = data.close[panamaIndex + 1];
                        const day3Price = data.close[panamaIndex + 3];
                        const day5Price = data.close[panamaIndex + 5];
                        const day10Price = data.close[panamaIndex + 10] || null;

                        impactAnalysisData.push({
                            Entreprise: companyName,
                            Symbole: symbol,
                            Type: isExposed ? 'Exposée' : 'Contrôle',
                            'Prix avant scandale': beforePrice ? beforePrice.toFixed(2) : 'N/A',
                            'Prix J+1': day1Price ? day1Price.toFixed(2) : 'N/A',
                            'Prix J+3': day3Price ? day3Price.toFixed(2) : 'N/A',
                            'Prix J+5': day5Price ? day5Price.toFixed(2) : 'N/A',
                            'Prix J+10': day10Price ? day10Price.toFixed(2) : 'N/A',
                            'Impact J+1 (%)':
                                beforePrice && day1Price
                                    ? (((day1Price - beforePrice) / beforePrice) * 100).toFixed(2)
                                    : 'N/A',
                            'Impact J+3 (%)':
                                beforePrice && day3Price
                                    ? (((day3Price - beforePrice) / beforePrice) * 100).toFixed(2)
                                    : 'N/A',
                            'Impact J+5 (%)':
                                beforePrice && day5Price
                                    ? (((day5Price - beforePrice) / beforePrice) * 100).toFixed(2)
                                    : 'N/A',
                            'Impact J+10 (%)':
                                beforePrice && day10Price
                                    ? (((day10Price - beforePrice) / beforePrice) * 100).toFixed(2)
                                    : 'N/A'
                        });
                    }
                }
            });

            // Créer le workbook
            const wb = XLSX.utils.book_new();

            // Ajouter les feuilles
            const summaryWs = XLSX.utils.json_to_sheet(summaryData);
            XLSX.utils.book_append_sheet(wb, summaryWs, 'Résumé analyse');

            const detailedWs = XLSX.utils.json_to_sheet(detailedData);
            XLSX.utils.book_append_sheet(wb, detailedWs, 'Données détaillées');

            const impactWs = XLSX.utils.json_to_sheet(impactAnalysisData);
            XLSX.utils.book_append_sheet(wb, impactWs, 'Impact Panama Papers');

            // Générer le nom de fichier
            const currentDate = new Date().toLocaleDateString('fr-FR').replace(/\//g, '-');
            const fileName = `Analyse_Panama_Papers_${timeWindow}_${currentDate}.xlsx`;

            // Télécharger le fichier
            XLSX.writeFile(wb, fileName);
        } catch (error) {
            console.error("Erreur lors de l'export Excel:", error);
            alert("Erreur lors de l'export Excel");
        }
    };

    const impactStats = calculateImpactStats();

    // Gestion des métadonnées de la page
    usePageMetadata(
        "Analyse de l'Impact des Panama Papers",
        "Analyse comparative de l'impact du scandale des Panama Papers (3 avril 2016) sur les cours de bourse des entreprises exposées vs non exposées",
        ['Panama Papers', 'Analyse', 'Impact', 'Scandale', 'Entreprises exposées', 'Entreprises non exposées']
    );

    return (
        <div className='container mx-auto space-y-6 p-6'>
            <div className='mb-8 text-center'>
                <h1 className='mb-4 text-4xl font-bold text-gray-900'>Analyse de l'Impact des Panama Papers</h1>
                <p className='text-lg text-gray-600'>
                    Analyse comparative de l'impact du scandale des Panama Papers (3 avril 2016) sur les cours de bourse
                    des entreprises exposées vs non exposées
                </p>
            </div>

            {/* Configuration */}
            <div className='rounded-lg bg-white p-6 shadow-lg'>
                <h2 className='mb-4 text-xl font-bold'>Configuration de l'analyse</h2>
                <div className='grid grid-cols-1 gap-6 md:grid-cols-3'>
                    {/* Entreprises exposées */}
                    <div>
                        <h3 className='mb-3 font-semibold text-red-600'>Entreprises exposées aux Panama Papers</h3>
                        <div className='max-h-48 space-y-2 overflow-y-auto'>
                            {exposedCompaniesList.length === 0 ? (
                                <div className='py-4 text-center text-gray-500'>
                                    <div className='animate-pulse'>Chargement des sociétés...</div>
                                </div>
                            ) : (
                                exposedCompaniesList.map((company) => (
                                    <div key={company.symbol} className='flex items-center space-x-2'>
                                        <input
                                            type='checkbox'
                                            id={`exposed-${company.symbol}`}
                                            checked={exposedCompanies.includes(company.symbol)}
                                            onChange={(e) =>
                                                handleExposedCompanyChange(company.symbol, e.target.checked)
                                            }
                                            className='h-4 w-4 rounded border-gray-300 text-red-600'
                                        />
                                        <label
                                            htmlFor={`exposed-${company.symbol}`}
                                            className='cursor-pointer text-sm leading-none font-medium'>
                                            {company.name}
                                            <span className='block text-xs text-gray-500'>
                                                {company.symbol} - {company.secteur}
                                            </span>
                                        </label>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Entreprises non exposées */}
                    <div>
                        <h3 className='mb-3 font-semibold text-green-600'>Entreprises de contrôle (non exposées)</h3>
                        <div className='max-h-48 space-y-2 overflow-y-auto'>
                            {nonExposedCompaniesList.length === 0 ? (
                                <div className='py-4 text-center text-gray-500'>
                                    <div className='animate-pulse'>Chargement des sociétés...</div>
                                </div>
                            ) : (
                                nonExposedCompaniesList.map((company) => (
                                    <div key={company.symbol} className='flex items-center space-x-2'>
                                        <input
                                            type='checkbox'
                                            id={`control-${company.symbol}`}
                                            checked={nonExposedCompanies.includes(company.symbol)}
                                            onChange={(e) =>
                                                handleNonExposedCompanyChange(company.symbol, e.target.checked)
                                            }
                                            className='h-4 w-4 rounded border-gray-300 text-green-600'
                                        />
                                        <label
                                            htmlFor={`control-${company.symbol}`}
                                            className='cursor-pointer text-sm leading-none font-medium'>
                                            {company.name}
                                            <span className='block text-xs text-gray-500'>
                                                {company.symbol} - {company.secteur}
                                            </span>
                                        </label>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Configuration */}
                    <div className='space-y-4'>
                        <div>
                            <label className='mb-2 block text-sm font-medium'>Benchmark</label>
                            <select
                                value={benchmark}
                                onChange={(e) => setBenchmark(e.target.value)}
                                className='w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none'>
                                <option value='^FCHI'>CAC 40</option>
                            </select>
                        </div>

                        <div>
                            <label className='mb-2 block text-sm font-medium'>Fenêtre d'analyse</label>
                            <select
                                value={timeWindow}
                                onChange={(e) => setTimeWindow(e.target.value)}
                                className='w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none'>
                                <option value='3months'>3 mois</option>
                                <option value='6months'>6 mois</option>
                                <option value='1year'>1 an</option>
                                <option value='2years'>2 ans</option>
                            </select>
                        </div>

                        <button
                            onClick={loadStockData}
                            disabled={loading}
                            className='w-full rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50'>
                            {loading ? 'Chargement...' : 'Actualiser les données'}
                        </button>

                        <button
                            onClick={handleExportExcel}
                            disabled={loading || Object.keys(stockData).length === 0}
                            className='flex w-full items-center justify-center gap-2 rounded-md bg-green-600 px-4 py-2 text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50'>
                            <FileSpreadsheet className='h-4 w-4' />
                            Exporter en Excel
                        </button>
                    </div>
                </div>
            </div>

            {/* Statistiques d'impact */}
            {impactStats && (
                <div className='rounded-lg bg-gradient-to-r from-red-50 to-green-50 p-6 shadow-lg'>
                    <h2 className='mb-4 text-center text-xl font-bold'>
                        Résumé de l'impact (5 jours après le scandale)
                    </h2>
                    <div className='grid grid-cols-1 gap-6 text-center md:grid-cols-3'>
                        <div className='rounded-lg bg-white p-4 shadow-sm'>
                            <div className='text-2xl font-bold text-red-600'>
                                {impactStats.exposedImpact.toFixed(2)}%
                            </div>
                            <div className='text-sm text-gray-600'>
                                Impact moyen
                                <br />
                                Entreprises exposées
                            </div>
                        </div>
                        <div className='rounded-lg bg-white p-4 shadow-sm'>
                            <div className='text-2xl font-bold text-green-600'>
                                {impactStats.nonExposedImpact.toFixed(2)}%
                            </div>
                            <div className='text-sm text-gray-600'>
                                Impact moyen
                                <br />
                                Entreprises de contrôle
                            </div>
                        </div>
                        <div className='rounded-lg bg-white p-4 shadow-sm'>
                            <div
                                className={`text-2xl font-bold ${impactStats.difference < 0 ? 'text-red-600' : 'text-green-600'}`}>
                                {impactStats.difference > 0 ? '+' : ''}
                                {impactStats.difference.toFixed(2)}%
                            </div>
                            <div className='text-sm text-gray-600'>
                                Différence
                                <br />
                                (Exposées - Contrôle)
                            </div>
                        </div>
                    </div>
                    <div className='mt-4 text-center text-sm text-gray-600'>
                        📊 Une différence négative indique que les entreprises exposées ont été plus impactées que le
                        groupe de contrôle
                    </div>
                </div>
            )}

            {/* Graphiques d'analyse */}
            {Object.keys(stockData).length > 0 && (
                <>
                    {/* Timeline avec repère Panama Papers */}
                    <div className='rounded-lg bg-white p-6 shadow-lg'>
                        <h2 className='mb-4 text-xl font-bold'>Évolution temporelle avec repère Panama Papers</h2>
                        <div ref={timelineChartRef} style={{ width: '100%', height: '500px' }}></div>
                    </div>

                    {/* Analyse des variations */}
                    <div className='rounded-lg bg-white p-6 shadow-lg'>
                        <h2 className='mb-4 text-xl font-bold'>Variations de cours par période</h2>
                        <div ref={variationChartRef} style={{ width: '100%', height: '400px' }}></div>
                    </div>

                    {/* Analyse des volumes */}
                    <div className='rounded-lg bg-white p-6 shadow-lg'>
                        <h2 className='mb-4 text-xl font-bold'>Volumes d'échange</h2>
                        <div ref={volumeChartRef} style={{ width: '100%', height: '400px' }}></div>
                    </div>

                    {/* Boxplot des rendements */}
                    <div className='rounded-lg bg-white p-6 shadow-lg'>
                        <h2 className='mb-4 text-xl font-bold'>Distribution des rendements avant/après</h2>
                        <div ref={boxplotChartRef} style={{ width: '100%', height: '400px' }}></div>
                    </div>
                </>
            )}

            {loading && (
                <div className='py-8 text-center'>
                    <div className='text-lg'>Chargement des données...</div>
                </div>
            )}
        </div>
    );
}
