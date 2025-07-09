'use client';

import React, { useEffect, useRef, useState } from 'react';

import { usePageMetadata } from '@/hooks/usePageMetadata';
import { exportMultipleCharts } from '@/utils/pdfExport';

import * as echarts from 'echarts';
import { CheckCircle, Download, FileText } from 'lucide-react';

interface Societe {
    nom: string;
    symbole: string;
    secteur?: string;
    type?: string;
    panamaPapers: boolean;
    bahamasLeaks: boolean;
    paradisePapers: boolean;
    pandoraPapers: boolean;
}

interface ChartData {
    symbol: string;
    companyName: string;
    chartElement: HTMLElement;
    statsData?: {
        openingValue: number;
        closingValue: number;
        firstDate: string;
        lastDate: string;
        currency: string;
    };
    scandaleInfo?: {
        panamaPapers: boolean;
        bahamasLeaks: boolean;
        paradisePapers: boolean;
        pandoraPapers: boolean;
    };
}

export default function ReportExportPage() {
    // Métadonnées pour la page d'export rapport
    usePageMetadata(
        'Export Rapport PDF | Compilation Analyses Financières',
        'Générez des rapports PDF professionnels avec analyses financières multi-entreprises. Compilez graphiques, statistiques et données boursières dans un document unique pour présentation ou archivage.',
        [
            'export PDF',
            'rapport financier',
            'analyse multi-entreprises',
            'rapport boursier',
            'documentation financière',
            'présentation investisseurs',
            "rapport d'analyse",
            'export données',
            'compilation graphiques',
            'rapport CAC 40',
            'analyse comparative',
            'document professionnel',
            'reporting financier'
        ]
    );

    const [societes, setSocietes] = useState<Societe[]>([]);
    const [selectedSocietes, setSelectedSocietes] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [isExporting, setIsExporting] = useState(false);
    const [exportProgress, setExportProgress] = useState(0);
    const [debugMessages, setDebugMessages] = useState<string[]>([]);

    // Fonction pour afficher les scandales de façon compacte
    const renderScandalesCompact = (societe: Societe) => {
        const scandales = [];
        if (societe.panamaPapers) scandales.push('Panama');
        if (societe.bahamasLeaks) scandales.push('Bahamas');
        if (societe.paradisePapers) scandales.push('Paradise');
        if (societe.pandoraPapers) scandales.push('Pandora');

        if (scandales.length === 0) {
            return (
                <span className="text-xs text-green-600">
                    ✓ Aucun scandale
                </span>
            );
        }

        return (
            <div className="text-xs text-red-600">
                ⚠️ {scandales.join(', ')}
            </div>
        );
    };

    useEffect(() => {
        const fetchSocietes = async () => {
            try {
                const response = await fetch('/societes.json');
                const data = await response.json();
                // Garder le CAC 40 en premier, puis les autres sociétés
                const cacIndex = data.find((s: Societe) => s.symbole === '^FCHI');
                const otherSocietes = data.filter((s: Societe) => s.symbole !== '^FCHI');
                const allSocietes = cacIndex ? [cacIndex, ...otherSocietes] : otherSocietes;
                setSocietes(allSocietes);

                // Sélectionner le CAC 40 et BNP.PA par défaut pour les tests
                const defaultSymbols = ['^FCHI', 'BNP.PA'];
                const defaultSelected = allSocietes
                    .filter((s: Societe) => defaultSymbols.includes(s.symbole))
                    .map((s: Societe) => s.symbole);
                setSelectedSocietes(defaultSelected);
            } catch (error) {
                console.error('Erreur lors du chargement des sociétés:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchSocietes();
    }, []);

    const handleSocieteToggle = (symbole: string) => {
        setSelectedSocietes((prev) =>
            prev.includes(symbole) ? prev.filter((s) => s !== symbole) : [...prev, symbole]
        );
    };

    const selectAll = () => {
        setSelectedSocietes(societes.map((s) => s.symbole));
    };

    const selectNone = () => {
        setSelectedSocietes([]);
    };

    // Fonction pour charger les données JSON d'une société
    const loadCompanyData = async (symbol: string) => {
        try {
            // Essayer d'abord avec le format .PA.json (pour les sociétés françaises)
            let response = await fetch(`/cours-de-bourse-data/${symbol}.json`);

            if (!response.ok) {
                // Si pas trouvé, essayer avec .PA ajouté
                response = await fetch(`/cours-de-bourse-data/${symbol}.PA.json`);
            }

            if (!response.ok) {
                throw new Error(`Données non trouvées pour ${symbol}`);
            }

            const data = await response.json();
            console.log(`Données chargées pour ${symbol}:`, data); // Debug
            return data;
        } catch (error) {
            console.error(`Erreur lors du chargement des données pour ${symbol}:`, error);
            return null;
        }
    };

    // Fonction pour créer un graphique ECharts
    const createChart = async (
        symbol: string,
        companyName: string
    ): Promise<{
        element: HTMLElement;
        stats: ChartData['statsData'];
    } | null> => {
        const data = await loadCompanyData(symbol);
        if (!data) return null;

        console.log(`Structure des données pour ${symbol}:`, data);

        // Extraire les données du format Yahoo Finance
        const chartData = data.chart?.result?.[0];
        if (!chartData) {
            console.error(`Pas de données chart pour ${symbol}`);
            return null;
        }

        const timestamps = chartData.timestamp || [];
        const indicators = chartData.indicators?.quote?.[0];
        const closes = indicators?.close || [];
        const opens = indicators?.open || [];
        const meta = chartData.meta || {};

        console.log(`Timestamps: ${timestamps.length}, Closes: ${closes.length}, Opens: ${opens.length}`);

        // Détecter si c'est l'indice CAC 40
        const isCAC40Index = symbol === '^FCHI' || meta.instrumentType === 'INDEX';
        console.log(`${symbol} est un indice: ${isCAC40Index}`);

        // Créer un container temporaire pour le graphique
        const chartContainer = document.createElement('div');
        chartContainer.style.width = '800px';
        chartContainer.style.height = '400px';
        chartContainer.style.position = 'absolute';
        chartContainer.style.top = '-9999px'; // Caché mais dans le DOM
        document.body.appendChild(chartContainer);

        // Initialiser ECharts
        const chart = echarts.init(chartContainer);

        // Filtrer les valeurs nulles et créer les données de série
        const validData = [];
        for (let i = 0; i < timestamps.length && i < closes.length; i++) {
            if (closes[i] != null && opens[i] != null) {
                const date = new Date(timestamps[i] * 1000);
                validData.push([date.toISOString().split('T')[0], closes[i]]);
            }
        }

        console.log(`Données valides pour ${symbol}: ${validData.length} points`);

        if (validData.length === 0) {
            console.error(`Aucune donnée valide pour ${symbol}`);
            chart.dispose();
            document.body.removeChild(chartContainer);
            return null;
        }

        // Configuration du graphique spécialisée selon le type
        const currency = isCAC40Index ? 'points' : meta.currency || 'EUR';
        const chartTitle = isCAC40Index ? `📈 ${companyName} (Indice Boursier)` : `💰 Cours de Bourse - ${companyName}`;

        const option = {
            title: {
                text: chartTitle,
                left: 'center',
                textStyle: {
                    fontSize: 16,
                    fontWeight: 'bold',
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
                    const dataPoint = params[0];
                    const unit = isCAC40Index ? 'points' : currency;
                    const label = isCAC40Index ? "Valeur de l'indice" : 'Cours';
                    const value = dataPoint.value[1];

                    if (isCAC40Index) {
                        return `Date: ${dataPoint.name}<br/>${label}: ${value.toFixed(2)} ${unit}<br/>📊 Indice de référence des 40 plus grandes capitalisations françaises`;
                    } else {
                        return `Date: ${dataPoint.name}<br/>${label}: ${value.toFixed(2)} ${unit}`;
                    }
                }
            },
            xAxis: {
                type: 'time',
                splitLine: {
                    show: false
                },
                axisLabel: {
                    formatter: '{yyyy}-{MM}-{dd}',
                    rotate: 45
                }
            },
            yAxis: {
                type: 'value',
                scale: true,
                name: isCAC40Index ? "Valeur de l'indice (points)" : `Prix (${currency})`,
                nameTextStyle: {
                    color: isCAC40Index ? '#dc2626' : '#1f2937',
                    fontWeight: 'bold'
                },
                splitLine: {
                    show: true,
                    lineStyle: {
                        type: 'dashed'
                    }
                },
                axisLabel: {
                    formatter: function (value: number) {
                        if (isCAC40Index) {
                            return value.toFixed(0) + ' pts';
                        } else {
                            return value.toFixed(2) + ' ' + currency;
                        }
                    }
                }
            },
            series: [
                {
                    name: isCAC40Index ? 'CAC 40 (Indice)' : 'Cours',
                    type: 'line',
                    smooth: true,
                    data: validData,
                    itemStyle: {
                        color: isCAC40Index ? '#dc2626' : '#3B82F6'
                    },
                    lineStyle: {
                        width: isCAC40Index ? 3 : 2,
                        color: isCAC40Index ? '#dc2626' : '#3B82F6'
                    },
                    symbol: isCAC40Index ? 'diamond' : 'circle',
                    symbolSize: isCAC40Index ? 4 : 2,
                    areaStyle: isCAC40Index
                        ? {
                              color: {
                                  type: 'linear',
                                  x: 0,
                                  y: 0,
                                  x2: 0,
                                  y2: 1,
                                  colorStops: [
                                      {
                                          offset: 0,
                                          color: 'rgba(220, 38, 38, 0.3)'
                                      },
                                      {
                                          offset: 1,
                                          color: 'rgba(220, 38, 38, 0.1)'
                                      }
                                  ]
                              }
                          }
                        : {
                              color: {
                                  type: 'linear',
                                  x: 0,
                                  y: 0,
                                  x2: 0,
                                  y2: 1,
                                  colorStops: [
                                      {
                                          offset: 0,
                                          color: 'rgba(59, 130, 246, 0.2)'
                                      },
                                      {
                                          offset: 1,
                                          color: 'rgba(59, 130, 246, 0.05)'
                                      }
                                  ]
                              }
                          }
                }
            ],
            grid: {
                left: '3%',
                right: '4%',
                bottom: '3%',
                containLabel: true
            }
        };

        chart.setOption(option);
        chart.setOption(option);

        // Attendre que le graphique soit complètement rendu
        await new Promise((resolve) => setTimeout(resolve, 1000));

        // Calculer les statistiques
        const firstValidIndex = 0;
        const lastValidIndex = validData.length - 1;

        const stats = {
            openingValue: validData[firstValidIndex][1],
            closingValue: validData[lastValidIndex][1],
            firstDate: validData[firstValidIndex][0],
            lastDate: validData[lastValidIndex][0],
            currency: isCAC40Index ? 'points' : currency
        };

        console.log(`Statistiques pour ${symbol}:`, stats);

        return { element: chartContainer, stats };
    };

    const testSingleChart = async () => {
        addDebugMessage("🧪 Test création d'un graphique simple...");

        try {
            const result = await createChart('BNP.PA', 'BNP PARIBAS');
            if (result) {
                addDebugMessage('✅ Graphique créé avec succès !');
                if (result.stats) {
                    addDebugMessage(`📊 Données: ${result.stats.firstDate} → ${result.stats.lastDate}`);
                    addDebugMessage(
                        `💰 Prix: ${result.stats.openingValue} → ${result.stats.closingValue} ${result.stats.currency}`
                    );
                }

                // Nettoyer l'élément
                setTimeout(() => {
                    try {
                        const chartInstance = echarts.getInstanceByDom(result.element);
                        if (chartInstance) {
                            chartInstance.dispose();
                        }
                        if (result.element.parentNode) {
                            result.element.parentNode.removeChild(result.element);
                        }
                    } catch (error) {
                        console.error('Erreur lors du nettoyage:', error);
                    }
                }, 2000);
            } else {
                addDebugMessage('❌ Échec de la création du graphique');
            }
        } catch (error) {
            addDebugMessage(`❌ Erreur: ${error}`);
        }
    };

    const addDebugMessage = (message: string) => {
        console.log(message);
        setDebugMessages((prev) => [...prev, message]);
    };

    const handleExportReport = async () => {
        if (selectedSocietes.length === 0) {
            alert('Veuillez sélectionner au moins une société');
            return;
        }

        setIsExporting(true);
        setExportProgress(0);
        setDebugMessages([]);
        addDebugMessage("Début de l'export...");

        try {
            const charts: ChartData[] = [];
            const tempElements: HTMLElement[] = [];

            for (let i = 0; i < selectedSocietes.length; i++) {
                const symbole = selectedSocietes[i];
                const societe = societes.find((s) => s.symbole === symbole);

                if (!societe) continue;

                setExportProgress(((i + 1) / selectedSocietes.length) * 50); // 50% pour la génération
                addDebugMessage(`Traitement de ${societe.nom} (${symbole})...`);

                try {
                    const chartData = await createChart(symbole, societe.nom);
                    if (chartData) {
                        charts.push({
                            symbol: symbole,
                            companyName: societe.nom,
                            chartElement: chartData.element,
                            statsData: chartData.stats,
                            scandaleInfo: {
                                panamaPapers: societe.panamaPapers,
                                bahamasLeaks: societe.bahamasLeaks,
                                paradisePapers: societe.paradisePapers,
                                pandoraPapers: societe.pandoraPapers
                            }
                        });
                        tempElements.push(chartData.element);
                        addDebugMessage(`✅ Graphique créé pour ${societe.nom}`);
                    } else {
                        addDebugMessage(`❌ Échec création graphique pour ${societe.nom}`);
                    }
                } catch (error) {
                    console.error(`Erreur lors de la création du graphique pour ${symbole}:`, error);
                    addDebugMessage(`❌ Erreur pour ${societe.nom}: ${error}`);
                }

                // Petite pause pour permettre le rendu
                await new Promise((resolve) => setTimeout(resolve, 100));
            }

            setExportProgress(75); // 75% avant l'export PDF

            if (charts.length === 0) {
                addDebugMessage("❌ Aucun graphique n'a pu être généré");
                alert("Aucun graphique n'a pu être généré");
                return;
            }

            addDebugMessage(`🎯 ${charts.length} graphiques créés, génération du PDF...`);

            await exportMultipleCharts(charts, {
                title: "Rapport d'Analyse Boursière CAC 40",
                subtitle: `Analyse comparative de ${charts.length} sociétés`,
                pageOrientation: 'landscape'
            });

            setExportProgress(100);

            // Nettoyer les éléments temporaires
            tempElements.forEach((element) => {
                try {
                    // Disposer le graphique ECharts
                    const chartInstance = echarts.getInstanceByDom(element);
                    if (chartInstance) {
                        chartInstance.dispose();
                    }
                    // Supprimer l'élément du DOM
                    if (element.parentNode) {
                        element.parentNode.removeChild(element);
                    }
                } catch (error) {
                    console.error('Erreur lors du nettoyage:', error);
                }
            });
        } catch (error) {
            console.error("Erreur lors de l'export:", error);
            alert("Erreur lors de l'export du rapport");
        } finally {
            setIsExporting(false);
            setExportProgress(0);
            // Nettoyer les messages de debug après 5 secondes
            setTimeout(() => setDebugMessages([]), 5000);
        }
    };

    if (loading) {
        return (
            <div className='container mx-auto px-4 py-8'>
                <div className='flex min-h-[400px] items-center justify-center'>
                    <div className='text-lg'>Chargement des sociétés...</div>
                </div>
            </div>
        );
    }

    return (
        <div className='container mx-auto px-4 py-8'>
            <div className='mb-8'>
                <h1 className='mb-4 text-center text-3xl font-bold'>📊 Export Rapport de Synthèse</h1>
                <p className='text-center text-gray-600'>Sélectionnez les sociétés à inclure dans votre rapport PDF</p>
            </div>

            {/* Contrôles de sélection */}
            <div className='mb-6 flex items-center justify-between'>
                <div className='flex gap-4'>
                    <button onClick={selectAll} className='rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600'>
                        Tout sélectionner
                    </button>
                    <button onClick={selectNone} className='rounded bg-gray-500 px-4 py-2 text-white hover:bg-gray-600'>
                        Tout désélectionner
                    </button>
                    <button
                        onClick={testSingleChart}
                        className='rounded bg-yellow-500 px-4 py-2 text-white hover:bg-yellow-600'
                        disabled={isExporting}>
                        🧪 Test
                    </button>
                    <button
                        onClick={handleExportReport}
                        disabled={isExporting || selectedSocietes.length === 0}
                        className='mx-auto flex items-center gap-2 rounded-lg bg-red-600 px-6 py-3 font-medium text-white shadow-lg hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50'>
                        {isExporting ? (
                            <>
                                <Download className='h-5 w-5 animate-spin' />
                                Export en cours... ({Math.round(exportProgress)}%)
                            </>
                        ) : (
                            <>
                                <FileText className='h-5 w-5' />
                                Générer le Rapport PDF
                            </>
                        )}
                    </button>
                </div>
                <div className='text-sm text-gray-600'>{selectedSocietes.length} société(s) sélectionnée(s)</div>
            </div>

            {/* Messages de debug permanents */}
            {debugMessages.length > 0 && (
                <div className='mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4'>
                    <h3 className='mb-2 font-semibold text-gray-800'>🔍 Messages de debug</h3>
                    <div className='max-h-40 space-y-1 overflow-y-auto'>
                        {debugMessages.map((msg, idx) => (
                            <div key={idx} className='text-sm text-gray-700'>
                                {msg}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Liste des sociétés */}
            <div className='mb-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'>
                {societes.map((societe) => (
                    <div
                        key={societe.symbole}
                        className={`cursor-pointer rounded-lg border p-4 transition-all ${
                            selectedSocietes.includes(societe.symbole)
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => handleSocieteToggle(societe.symbole)}>
                        <div className='flex items-center justify-between'>
                            <div className="flex-1">
                                <h3 className='font-semibold'>{societe.nom}</h3>
                                <p className='text-sm text-gray-600'>{societe.symbole}</p>
                                {societe.secteur && (
                                    <p className='text-xs text-gray-500'>{societe.secteur}</p>
                                )}
                                {/* Affichage des scandales */}
                                <div className="mt-1">
                                    {renderScandalesCompact(societe)}
                                </div>
                            </div>
                            {selectedSocietes.includes(societe.symbole) && (
                                <CheckCircle className='h-5 w-5 text-blue-500' />
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Bouton d'export */}
            <div className='text-center'>
                {isExporting && (
                    <div className='mx-auto mt-4 w-full max-w-md'>
                        <div className='h-2 rounded-full bg-gray-200'>
                            <div
                                className='h-2 rounded-full bg-blue-600 transition-all duration-300'
                                style={{ width: `${exportProgress}%` }}></div>
                        </div>

                        {/* Messages de debug */}
                        {debugMessages.length > 0 && (
                            <div className='mt-4 max-h-32 overflow-y-auto rounded border bg-gray-50 p-2 text-xs'>
                                {debugMessages.map((msg, idx) => (
                                    <div key={idx} className='mb-1 text-gray-700'>
                                        {msg}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className='mt-4 rounded-lg border border-yellow-200 bg-yellow-50 p-4'>
                <h3 className='mb-2 font-semibold text-yellow-800'>ℹ️ Note importante</h3>
                <p className='text-sm text-yellow-700'>
                    Le processus de génération peut prendre quelques minutes selon le nombre de sociétés choisies, car
                    chaque graphique est généré individuellement avec les vraies données boursières.
                </p>
            </div>
        </div>
    );
}
