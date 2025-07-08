const fs = require('fs');
const path = require('path');

// Configuration
const csvFile = './societe.csv'; // Fichier CSV des sociétés
const outputDir = './cours-de-bourse-data'; // Dossier de sortie
const delayBetweenRequests = 2000; // Délai entre les requêtes (2 secondes)

// Configuration des périodes (timestamps UNIX)
const startDate = new Date('2015-04-03'); // Date de début
const endDate = new Date('20256-04-03'); // Date de fin
const period1 = Math.floor(startDate.getTime() / 1000); // Timestamp UNIX début
const period2 = Math.floor(endDate.getTime() / 1000); // Timestamp UNIX fin

console.log(`📅 Période configurée: ${startDate.toLocaleDateString('fr-FR')} → ${endDate.toLocaleDateString('fr-FR')}`);
console.log(`🔢 Timestamps: ${period1} → ${period2}`);

// Fonction pour lire et parser le fichier CSV
function readCSV() {
    try {
        const csvContent = fs.readFileSync(csvFile, 'utf8');
        const lines = csvContent.split('\n').filter((line) => line.trim() !== '');

        const societes = lines
            .map((line) => {
                const [nom, symbole] = line.split(';');
                return {
                    nom: nom.trim(),
                    symbole: symbole.trim()
                };
            })
            .filter((societe) => societe.nom && societe.symbole);

        console.log(`📄 ${societes.length} sociétés trouvées dans le fichier CSV`);
        return societes;
    } catch (error) {
        console.error(`❌ Erreur lors de la lecture du fichier CSV: ${error.message}`);
        return [];
    }
}

// Fonction pour attendre un délai
function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

// Fonction pour créer le dossier de sortie s'il n'existe pas
function ensureOutputDir() {
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
        console.log(`📁 Dossier créé: ${outputDir}`);
    }
}

// Fonction pour sauvegarder les données
function saveData(data, filename, societeName) {
    try {
        const jsonData = JSON.stringify(data, null, 2);
        fs.writeFileSync(filename, jsonData, 'utf8');
        console.log(`✅ Données sauvegardées: ${filename}`);

        // Afficher quelques statistiques
        if (data.chart && data.chart.result && data.chart.result[0]) {
            const result = data.chart.result[0];
            const meta = result.meta;
            const timestamps = result.timestamp;

            console.log(`📊 Statistiques pour ${societeName}:`);
            console.log(`   - Société: ${meta.longName || meta.shortName || societeName}`);
            console.log(`   - Symbole: ${meta.symbol}`);
            console.log(`   - Devise: ${meta.currency}`);
            console.log(`   - Nombre de points: ${timestamps ? timestamps.length : 0}`);

            if (timestamps && timestamps.length > 0) {
                const firstDate = new Date(timestamps[0] * 1000).toLocaleDateString('fr-FR');
                const lastDate = new Date(timestamps[timestamps.length - 1] * 1000).toLocaleDateString('fr-FR');
                console.log(`   - Période: ${firstDate} → ${lastDate}`);
            }
        }
    } catch (error) {
        console.error(`❌ Erreur lors de la sauvegarde pour ${societeName}: ${error.message}`);
    }
}

// Fonction pour récupérer les données d'une société
async function fetchDataForSymbol(societe, index, total) {
    const { nom, symbole } = societe;
    const outputFile = path.join(outputDir, `${symbole}.json`);

    // Construire l'URL avec le symbole correct et les périodes configurables
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbole)}?events=capitalGain%7Cdiv%7Csplit&formatted=true&includeAdjustedClose=true&interval=1d&period1=${period1}&period2=${period2}&symbol=${symbole}&userYfid=true&lang=fr-FR&region=FR`;

    console.log(`🚀 [${index + 1}/${total}] Récupération des données pour ${nom} (${symbole})...`);

    try {
        const response = await fetch(url, {
            headers: {
                accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
                'accept-language': 'en-US,en;q=0.9,fr;q=0.8,fr-FR;q=0.7',
                'cache-control': 'no-cache',
                pragma: 'no-cache',
                priority: 'u=0, i',
                'sec-ch-ua': '"Google Chrome";v="137", "Chromium";v="137", "Not/A)Brand";v="24"',
                'sec-ch-ua-mobile': '?0',
                'sec-ch-ua-platform': '"Linux"',
                'sec-fetch-dest': 'document',
                'sec-fetch-mode': 'navigate',
                'sec-fetch-site': 'none',
                'sec-fetch-user': '?1',
                'upgrade-insecure-requests': '1',
                cookie: 'dflow=660; PH=l=fr-FR; F=d=r5X2nHc9vNscePCnminyeINOv158VUo1cA--; Y=v=1&n=0u0p7v5p8n2nn&l=243ss/o&p=m29vvfr00000000&r=1g&intl=fr; GUC=AQAACAFoVChof0IeiwSy&s=AQAAAEHYp_nN&g=aFLgaA; ucs=tr=1751994814000; OTH=v=2&s=0&d=eyJraWQiOiIwIiwiYWxnIjoiUlMyNTYifQ.eyJjdSI6eyJndWlkIjoiTFdBQllKSUE0NU5UWTZFSFRMSDVJRUFNNFkiLCJwZXJzaXN0ZW50Ijp0cnVlLCJzaWQiOiJuYVBIVGdiWngyZDgifX0.fs7KHilW8v90OZJIunJ1ksVmFXRu_8lVxnbr9QTkgfsZWowDMNOTZ1zJMYFuCUoU9YcWjIAs0dAjgO6WcKT1K2R8rb9R2r1U9vSJyA33tPSLtSKUcvLm9R2WnCRj5JXxF03R7ipvSkykiXF9fPSP9ZZx0j9krixnwGpuGHQ_NEo; T=af=JnRzPTE3NTE5MDg0MTQmcHM9ZUkzUzlROUJPbGRSdzZlNGcxNjU3Zy0t&d=bnMBeWFob28BZwFMV0FCWUpJQTQ1TlRZNkVIVExINUlFQU00WQFhYwFBSGdxUHB1UwFhbAFjZWQyMgFzYwFkZXNrdG9wX3dlYgFmcwFpazFVNkp4bl85TXYBenoBLkFBYm9CQTdFAWEBUUFFAWxhdAFIQ3dKb0IBbnUBMA--&kt=EAAZfzi6TwIuO7cJggV0ZZ5OQ--~I&ku=FAAokGdgnZRJJnO8o4__SVQx8chrMq0GC09HFOayj6Z0joqFAHqynzJtHBkmAAc4DY2PEeEJLedkLnp.chI4vqhFlOuqHnDi47m5pDURBJXSjqTYGxy9mOb2vcg4jWN0QmveM7MO3Bp8qKXsISSvtuDy0ZRzSdcUa3abjA2vbwAY0c-~E; OTHD=g=484A811FA0DB88552DB01ED57402BF06D6CF13D0A523982DB4D1DFA10086C7EF&s=6C71FE620F8C285347B893C4302FA7574EC7867F7A4BA3899FEFC2A616312F00&b=bid-20v8bqtjnl8tj&j=fr&bd=94cd2ab3f18e692cbb1311368d92c8df&gk=x1a9z-qJCjBBcc&sk=x1a9z-qJCjBBcc&bk=x1a9z-qJCjBBcc&iv=6A910CE23BD9A762CEC3693DE32CEFA2&v=1&u=0; EuConsent=CQQ_SoAQQ_SoAAOACKFRBpFgAAAAAAAAACiQAAAAAAAA; A1=d=AQABBLOjemcCELBASMkdXoc-TmzEmdcLfSAFEgAACAEoVGh_aOWoJm0ABiEAAAcIs6N6Z9cLfSAID5ALc2rD8lBBlpEF-CP6NwkBBwoBKw&S=AQAAAoUTRrmZuCSVbPC3ZrzlHDA; A1S=d=AQABBLOjemcCELBASMkdXoc-TmzEmdcLfSAFEgAACAEoVGh_aOWoJm0ABiEAAAcIs6N6Z9cLfSAID5ALc2rD8lBBlpEF-CP6NwkBBwoBKw&S=AQAAAoUTRrmZuCSVbPC3ZrzlHDA; A3=d=AQABBLOjemcCELBASMkdXoc-TmzEmdcLfSAFEgAACAEoVGh_aOWoJm0ABiEAAAcIs6N6Z9cLfSAID5ALc2rD8lBBlpEF-CP6NwkBBwoBKw&S=AQAAAoUTRrmZuCSVbPC3ZrzlHDA; cmp=t=1751952489&j=1&u=1---&v=88; PRF=ft%3DthemeSwitchEducation%26t%3D%255EFCHI%252BBNP.PA%252BURW.PA%252BUL.PA%26dock-collapsed%3Dtrue'
            },
            referrerPolicy: 'strict-origin-when-cross-origin',
            body: null,
            method: 'GET'
        });

        if (!response.ok) {
            throw new Error(`Erreur HTTP: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        console.log(`📦 Données récupérées avec succès pour ${nom}`);

        // Sauvegarder les données
        saveData(data, outputFile, nom);

        return { success: true, societe: nom };
    } catch (error) {
        console.error(`❌ Erreur pour ${nom} (${symbole}): ${error.message}`);
        return { success: false, societe: nom, error: error.message };
    }
}

// Fonction utilitaire pour créer des périodes prédéfinies
function createPeriod(preset) {
    const now = new Date();
    let start, end;

    switch (preset) {
        case '1year':
            start = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
            end = now;
            break;
        case '2years':
            start = new Date(now.getFullYear() - 2, now.getMonth(), now.getDate());
            end = now;
            break;
        case '5years':
            start = new Date(now.getFullYear() - 5, now.getMonth(), now.getDate());
            end = now;
            break;
        case 'ytd': // Year to date
            start = new Date(now.getFullYear(), 0, 1);
            end = now;
            break;
        case 'custom':
        default:
            // Utiliser les dates configurées manuellement
            return { period1, period2, startDate, endDate };
    }

    return {
        period1: Math.floor(start.getTime() / 1000),
        period2: Math.floor(end.getTime() / 1000),
        startDate: start,
        endDate: end
    };
}

// Pour utiliser un preset, décommentez la ligne suivante et commentez la configuration manuelle:
// const { period1, period2, startDate, endDate } = createPeriod('1year');

// Fonction principale
async function fetchAllData() {
    console.log(`🌟 Démarrage du téléchargement des données de bourse`);
    console.log(`📅 Période: ${startDate.toLocaleDateString('fr-FR')} → ${endDate.toLocaleDateString('fr-FR')}`);

    // Lire le fichier CSV
    const societes = readCSV();
    if (societes.length === 0) {
        console.error(`❌ Aucune société trouvée dans le fichier CSV`);
        process.exit(1);
    }

    // Créer le dossier de sortie
    ensureOutputDir();

    const results = [];
    const startTime = Date.now();

    // Traiter chaque société
    for (let i = 0; i < societes.length; i++) {
        const societe = societes[i];

        // Récupérer les données
        const result = await fetchDataForSymbol(societe, i, societes.length);
        results.push(result);

        // Attendre entre les requêtes (sauf pour la dernière)
        if (i < societes.length - 1) {
            console.log(`⏳ Attente de ${delayBetweenRequests / 1000}s avant la prochaine requête...`);
            await delay(delayBetweenRequests);
        }
    }

    // Afficher le résumé
    const endTime = Date.now();
    const duration = ((endTime - startTime) / 1000).toFixed(1);
    const successful = results.filter((r) => r.success).length;
    const failed = results.filter((r) => !r.success).length;

    console.log(`\n🎯 ===== RÉSUMÉ =====`);
    console.log(
        `📅 Période traitée: ${startDate.toLocaleDateString('fr-FR')} → ${endDate.toLocaleDateString('fr-FR')}`
    );
    console.log(`⏱️  Durée totale: ${duration}s`);
    console.log(`✅ Réussies: ${successful}`);
    console.log(`❌ Échouées: ${failed}`);
    console.log(`📁 Fichiers sauvegardés dans: ${outputDir}`);

    if (failed > 0) {
        console.log(`\n❌ Sociétés en échec:`);
        results
            .filter((r) => !r.success)
            .forEach((r) => {
                console.log(`   - ${r.societe}: ${r.error}`);
            });
    }
}

console.log(`🚀 Récupération des données pour toutes les sociétés...`);
fetchAllData()
    .then(() => {
        console.log(`🎉 Toutes les données ont été récupérées avec succès !`);
    })
    .catch((error) => {
        console.error(`❌ Une erreur s'est produite: ${error.message}`);
        process.exit(1);
    });
