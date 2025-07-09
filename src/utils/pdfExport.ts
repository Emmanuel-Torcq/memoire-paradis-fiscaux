import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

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

interface ExportOptions {
    title?: string;
    subtitle?: string;
    includeDate?: boolean;
    pageOrientation?: 'portrait' | 'landscape';
}

export class PDFExporter {
    private pdf: jsPDF;
    private currentY: number = 20;
    private pageHeight: number;
    private pageWidth: number;
    private margin: number = 20;

    constructor(orientation: 'portrait' | 'landscape' = 'portrait') {
        this.pdf = new jsPDF({
            orientation: orientation,
            unit: 'mm',
            format: 'a4'
        });

        this.pageWidth = this.pdf.internal.pageSize.getWidth();
        this.pageHeight = this.pdf.internal.pageSize.getHeight();
    }

    // Ajouter le titre principal
    addTitle(title: string, subtitle?: string) {
        this.pdf.setFontSize(20);
        this.pdf.setFont('helvetica', 'bold');
        this.pdf.text(title, this.pageWidth / 2, this.currentY, { align: 'center' });
        this.currentY += 15;

        if (subtitle) {
            this.pdf.setFontSize(14);
            this.pdf.setFont('helvetica', 'normal');
            this.pdf.text(subtitle, this.pageWidth / 2, this.currentY, { align: 'center' });
            this.currentY += 10;
        }

        // Ajouter la date
        this.pdf.setFontSize(10);
        this.pdf.setFont('helvetica', 'italic');
        const dateStr = `Généré le ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`;
        this.pdf.text(dateStr, this.pageWidth / 2, this.currentY, { align: 'center' });
        this.currentY += 20;
    }

    // Ajouter une nouvelle page si nécessaire
    checkPageBreak(requiredHeight: number) {
        if (this.currentY + requiredHeight > this.pageHeight - this.margin) {
            this.pdf.addPage();
            this.currentY = 20;
        }
    }

    // Ajouter un graphique
    async addChart(chartData: ChartData) {
        const { symbol, companyName, chartElement, statsData, scandaleInfo } = chartData;

        // Vérifier s'il faut une nouvelle page
        this.checkPageBreak(100);

        // Titre de la section
        this.pdf.setFontSize(16);
        this.pdf.setFont('helvetica', 'bold');
        this.pdf.text(`${companyName} (${symbol})`, this.margin, this.currentY);
        this.currentY += 10;

        // Capturer le graphique
        try {
            const canvas = await html2canvas(chartElement, {
                backgroundColor: '#ffffff',
                scale: 2,
                logging: false,
                useCORS: true
            });

            // Calculer les dimensions pour s'adapter à la page
            const imgWidth = this.pageWidth - (this.margin * 2);
            const imgHeight = (canvas.height * imgWidth) / canvas.width;

            // Vérifier si l'image tient sur la page
            this.checkPageBreak(imgHeight + 30);

            // Ajouter l'image
            const imgData = canvas.toDataURL('image/png');
            this.pdf.addImage(imgData, 'PNG', this.margin, this.currentY, imgWidth, imgHeight);
            this.currentY += imgHeight + 10;

            // Ajouter les statistiques si disponibles
            if (statsData) {
                this.addStatistics(statsData);
            }

            // Ajouter les informations sur les scandales si disponibles
            if (scandaleInfo) {
                this.addScandaleInfo(scandaleInfo);
            }

            this.currentY += 15;

        } catch (error) {
            console.error('Erreur lors de la capture du graphique:', error);

            // Ajouter un message d'erreur dans le PDF
            this.pdf.setFontSize(12);
            this.pdf.setTextColor(255, 0, 0);
            this.pdf.text('Erreur lors de la capture du graphique', this.margin, this.currentY);
            this.pdf.setTextColor(0, 0, 0);
            this.currentY += 20;
        }
    }

    // Ajouter les statistiques
    private addStatistics(stats: ChartData['statsData']) {
        if (!stats) return;

        this.checkPageBreak(40);

        this.pdf.setFontSize(12);
        this.pdf.setFont('helvetica', 'bold');
        this.pdf.text('Statistiques de la période :', this.margin, this.currentY);
        this.currentY += 8;

        this.pdf.setFont('helvetica', 'normal');
        this.pdf.setFontSize(10);

        const leftCol = this.margin;
        const rightCol = this.pageWidth / 2;

        // Colonne de gauche
        this.pdf.text(`Ouverture (${stats.firstDate}) :`, leftCol, this.currentY);
        this.pdf.text(`${stats.openingValue.toFixed(2)} ${stats.currency}`, leftCol + 50, this.currentY);

        // Colonne de droite
        this.pdf.text(`Clôture (${stats.lastDate}) :`, rightCol, this.currentY);
        this.pdf.text(`${stats.closingValue.toFixed(2)} ${stats.currency}`, rightCol + 50, this.currentY);

        this.currentY += 6;

        // Calculs
        const variation = ((stats.closingValue - stats.openingValue) / stats.openingValue) * 100;
        const difference = stats.closingValue - stats.openingValue;

        this.pdf.text(`Variation totale :`, leftCol, this.currentY);
        this.pdf.text(`${variation.toFixed(2)}%`, leftCol + 50, this.currentY);

        this.pdf.text(`Différence absolue :`, rightCol, this.currentY);
        this.pdf.text(`${difference.toFixed(2)} ${stats.currency}`, rightCol + 50, this.currentY);

        this.currentY += 10;
    }

    // Ajouter les informations sur les scandales
    private addScandaleInfo(scandaleInfo: ChartData['scandaleInfo']) {
        if (!scandaleInfo) return;

        this.checkPageBreak(30);

        this.pdf.setFontSize(12);
        this.pdf.setFont('helvetica', 'bold');
        this.pdf.text('Implication dans les scandales fiscaux :', this.margin, this.currentY);
        this.currentY += 8;

        this.pdf.setFont('helvetica', 'normal');
        this.pdf.setFontSize(10);

        const scandales = [];
        if (scandaleInfo.panamaPapers) scandales.push('Panama Papers');
        if (scandaleInfo.bahamasLeaks) scandales.push('Bahamas Leaks');
        if (scandaleInfo.paradisePapers) scandales.push('Paradise Papers');
        if (scandaleInfo.pandoraPapers) scandales.push('Pandora Papers');

        if (scandales.length === 0) {
            this.pdf.setTextColor(0, 150, 0);
            this.pdf.text('✓ Aucun scandale identifié', this.margin, this.currentY);
            this.pdf.setTextColor(0, 0, 0);
        } else {
            this.pdf.setTextColor(200, 0, 0);
            this.pdf.text(`⚠ Impliqué dans : ${scandales.join(', ')}`, this.margin, this.currentY);
            this.pdf.setTextColor(0, 0, 0);
        }

        this.currentY += 10;
    }

    // Sauvegarder le PDF
    save(filename: string = 'rapport-bourse.pdf') {
        this.pdf.save(filename);
    }

    // Obtenir le blob pour d'autres usages
    getBlob(): Blob {
        return this.pdf.output('blob');
    }
}

// Fonction utilitaire pour exporter un graphique unique
export async function exportSingleChart(
    chartElement: HTMLElement,
    chartData: Omit<ChartData, 'chartElement'>,
    options: ExportOptions = {}
) {
    const exporter = new PDFExporter(options.pageOrientation);

    if (options.title) {
        exporter.addTitle(options.title, options.subtitle);
    }

    await exporter.addChart({ ...chartData, chartElement });

    const filename = `${chartData.symbol}-${new Date().toISOString().split('T')[0]}.pdf`;
    exporter.save(filename);
}

// Fonction pour exporter plusieurs graphiques
export async function exportMultipleCharts(
    charts: ChartData[],
    options: ExportOptions = {}
) {
    const exporter = new PDFExporter(options.pageOrientation);

    const title = options.title || 'Rapport d\'Analyse Boursière';
    const subtitle = options.subtitle || `${charts.length} sociétés analysées`;

    exporter.addTitle(title, subtitle);

    for (const chart of charts) {
        await exporter.addChart(chart);
    }

    const filename = `rapport-bourse-${new Date().toISOString().split('T')[0]}.pdf`;
    exporter.save(filename);
}
