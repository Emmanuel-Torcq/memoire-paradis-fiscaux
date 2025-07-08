import * as echarts from 'echarts';

// Test simple ECharts en Node.js
console.log('🧪 Test ECharts...');

try {
    // Créer un container virtuel
    const { JSDOM } = require('jsdom');
    const dom = new JSDOM('<!DOCTYPE html><html><body><div id="chart"></div></body></html>');

    // Assigner le DOM global
    global.window = dom.window;
    global.document = dom.window.document;
    global.navigator = dom.window.navigator;

    // Créer un élément de test
    const chartElement = document.createElement('div');
    chartElement.style.width = '800px';
    chartElement.style.height = '400px';

    // Initialiser ECharts
    const chart = echarts.init(chartElement);

    // Données de test
    const testData = [
        ['2023-01-01', 100],
        ['2023-01-02', 105],
        ['2023-01-03', 102],
        ['2023-01-04', 108],
        ['2023-01-05', 110]
    ];

    // Configuration simple
    const option = {
        title: { text: 'Test Chart' },
        xAxis: { type: 'time' },
        yAxis: { type: 'value' },
        series: [
            {
                name: 'Test',
                type: 'line',
                data: testData
            }
        ]
    };

    chart.setOption(option);

    console.log('✅ ECharts initialisé avec succès');
    console.log('📊 Données de test:', testData.length, 'points');

    // Cleanup
    chart.dispose();
} catch (error) {
    console.error('❌ Erreur ECharts:', error);
}

export {};
