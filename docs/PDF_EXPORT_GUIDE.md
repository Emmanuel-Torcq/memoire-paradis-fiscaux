# 📊 Export PDF des Graphiques Boursiers

## Vue d'ensemble

Cette fonctionnalité permet d'exporter les graphiques boursiers et leurs statistiques sous forme de documents PDF professionnels.

## 🎯 Fonctionnalités

### 1. Export Simple (Page individuelle)
- **Emplacement** : Bouton "Exporter en PDF" sur chaque page de graphique
- **Contenu** : Graphique + statistiques d'une société
- **Format** : PDF paysage optimisé pour les graphiques

### 2. Export Rapport de Synthèse
- **Emplacement** : `/export-rapport`
- **Contenu** : Rapport multi-sociétés personnalisable
- **Sélection** : Interface pour choisir les sociétés à inclure

## 🔧 Technologies Utilisées

- **jsPDF** : Génération des documents PDF
- **html2canvas** : Capture des éléments graphiques HTML
- **ECharts** : Bibliothèque de graphiques (déjà utilisée)

## 📖 Guide d'utilisation

### Export Simple
1. Naviguez vers une page de graphique (`/cours-de-bourse` ou `/cours-de-bourse/candlestick`)
2. Attendez que le graphique se charge complètement
3. Cliquez sur le bouton "Exporter en PDF"
4. Le PDF sera automatiquement téléchargé

### Export Rapport de Synthèse
1. Allez sur `/export-rapport`
2. Sélectionnez les sociétés à inclure dans le rapport
3. Cliquez sur "Générer le Rapport PDF"
4. Attendez la fin du processus (barre de progression)
5. Le rapport sera téléchargé automatiquement

## 📋 Structure du PDF

### Document Simple
```
- Page de titre avec nom de la société
- Graphique capturé en haute résolution
- Tableau de statistiques :
  * Cours d'ouverture et de clôture
  * Variation totale (% et valeur absolue)
  * Dates de la période
```

### Rapport de Synthèse
```
- Page de titre du rapport
- Pour chaque société :
  * Titre de section
  * Graphique
  * Statistiques détaillées
- Pagination automatique
```

## ⚙️ Configuration

### Options d'export disponibles :

```typescript
interface ExportOptions {
  title?: string;           // Titre personnalisé
  subtitle?: string;        // Sous-titre
  includeDate?: boolean;    // Inclure la date de génération
  pageOrientation?: 'portrait' | 'landscape'; // Orientation
}
```

### Personnalisation possible :

1. **Orientation** : Portrait ou Paysage
2. **Titre et sous-titre** : Personnalisables
3. **Date de génération** : Optionnelle
4. **Format de page** : A4 par défaut

## 🎨 Qualité d'export

- **Résolution** : 2x (haute qualité)
- **Format image** : PNG avec fond blanc
- **Compression** : Optimisée pour la taille du fichier
- **Polices** : Helvetica (compatible PDF)

## 🔍 Dépannage

### Problèmes courants :

1. **"Aucune donnée à exporter"**
   - Assurez-vous que le graphique est complètement chargé
   - Vérifiez que les données sont présentes

2. **Export incomplet**
   - Attendez que tous les éléments soient visibles
   - Vérifiez la console pour les erreurs

3. **Fichier PDF vide**
   - Problème de capture canvas
   - Vérifiez les permissions navigateur

### Optimisations :

- **Performance** : Délai entre captures pour éviter la surcharge
- **Mémoire** : Nettoyage automatique des éléments temporaires
- **Compatibilité** : Testé sur Chrome, Firefox, Safari

## 📱 Compatibilité

- ✅ Chrome 80+
- ✅ Firefox 75+
- ✅ Safari 13+
- ✅ Edge 80+
- ⚠️ Internet Explorer : Non supporté

## 🚀 Améliorations futures

1. **Templates personnalisés** : Choix de mise en page
2. **Export Excel** : Alternative tableur
3. **Envoi par email** : Partage direct
4. **Planification** : Export automatique périodique
5. **Watermark** : Ajout de logo/signature

## 💡 Conseils d'utilisation

1. **Qualité optimale** : Attendez le chargement complet
2. **Sélection multiple** : Limitez à 10-15 sociétés max pour les performances
3. **Navigation** : Utilisez les liens dans la barre de navigation
4. **Stockage** : Les PDFs sont générés côté client (pas de stockage serveur)

## 🔗 Liens utiles

- [Documentation jsPDF](https://github.com/parallax/jsPDF)
- [Documentation html2canvas](https://html2canvas.hertzen.com/)
- [Guide ECharts](https://echarts.apache.org/handbook/en/basics/download/)
