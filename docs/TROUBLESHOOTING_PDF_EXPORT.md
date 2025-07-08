# Guide de Dépannage - Export PDF

## ❌ Problème résolu : "Erreur lors de la capture du graphique"

### Description du problème
L'export PDF global des rapports multi-sociétés échouait avec l'erreur "Erreur lors de la capture du graphique".

### Cause identifiée
Le code initial créait des éléments DOM temporaires factices (`div` avec texte) au lieu de vrais graphiques ECharts, et les supprimait avant que `html2canvas` puisse les capturer.

```typescript
// ❌ Code problématique (avant correction)
const tempDiv = document.createElement('div');
tempDiv.style.backgroundColor = '#f0f0f0';
tempDiv.textContent = `Graphique ${societe.nom}`;
document.body.appendChild(tempDiv);

// Problème : suppression immédiate
setTimeout(() => document.body.removeChild(tempDiv), 100);
```

### ✅ Solution implémentée

#### 1. Génération de vrais graphiques ECharts
- Remplacement des `div` factices par des vrais graphiques ECharts
- Chargement dynamique des données JSON pour chaque société
- Configuration complète des options de graphique (titre, axes, séries, etc.)

```typescript
// ✅ Code corrigé
const createChart = async (symbol: string, companyName: string) => {
    const data = await loadCompanyData(symbol);
    const chartContainer = document.createElement('div');
    const chart = echarts.init(chartContainer);
    
    // Configuration du graphique avec vraies données
    const option = {
        title: { text: `Cours de Bourse - ${companyName}` },
        // ... configuration complète
    };
    
    chart.setOption(option);
    return { element: chartContainer, stats };
};
```

#### 2. Amélioration de la capture HTML2Canvas
- Ajout d'un délai pour le rendu complet : `await new Promise(resolve => setTimeout(resolve, 500));`
- Configuration optimisée d'`html2canvas` avec options spécifiques pour ECharts
- Gestion de la visibilité des éléments clonés
- Nettoyage approprié des instances ECharts

```typescript
// Configuration optimisée html2canvas
const canvas = await html2canvas(chartElement, {
    scale: 2,
    useCORS: true,
    allowTaint: true,
    backgroundColor: '#ffffff',
    width: chartElement.offsetWidth,
    height: chartElement.offsetHeight,
    onclone: (clonedDoc) => {
        const clonedElement = clonedDoc.querySelector('div') as HTMLElement;
        if (clonedElement) {
            clonedElement.style.position = 'static';
            clonedElement.style.visibility = 'visible';
        }
    }
});
```

#### 3. Gestion des ressources
- Nettoyage approprié des instances ECharts avec `chart.dispose()`
- Suppression sécurisée des éléments DOM temporaires
- Gestion d'erreurs améliorée avec fallback

### Fichiers modifiés
- `/src/app/export-rapport/page.tsx` : Logique de génération des graphiques
- `/src/utils/pdfExport.ts` : Amélioration de la capture et configuration html2canvas
- `/package.json` : Déplacement d'ECharts vers `dependencies`

### Test de validation
1. Aller sur `/export-rapport`
2. Sélectionner plusieurs sociétés du CAC 40
3. Cliquer sur "Générer le Rapport PDF"
4. Vérifier que les vrais graphiques avec données réelles sont générés
5. Confirmer que le PDF contient des graphiques valides et non des messages d'erreur

### Performance
- Temps de génération : ~1-2 secondes par graphique
- Qualité d'image : Haute résolution (scale: 2)
- Taille du PDF : Optimisée avec compression PNG

### Améliorations futures possibles
- [ ] Cache des données de société pour éviter les rechargements
- [ ] Génération de graphiques en parallèle (avec limite de concurrence)
- [ ] Option de choisir le type de graphique (ligne vs chandelier)
- [ ] Prévisualisation avant export
