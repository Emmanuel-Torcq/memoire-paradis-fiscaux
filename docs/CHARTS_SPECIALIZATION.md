# Graphiques Spécialisés par Type d'Instrument

## 📊 Indice CAC 40 (^FCHI)

### Caractéristiques spécifiques :
- **Unité** : Points (pts) au lieu d'euros
- **Type** : INDEX dans les métadonnées Yahoo Finance
- **Titre** : "Indice CAC 40" au lieu de "Cours de Bourse"
- **Couleur** : Rouge (#dc2626) pour se démarquer des actions individuelles
- **Style** : 
  - Ligne plus épaisse (3px vs 2px)
  - Zone colorée sous la courbe (gradient rouge)
  - Symboles légèrement plus grands

### Configuration ECharts :
```typescript
// Détection automatique de l'indice
const isCAC40Index = symbol === '^FCHI' || meta.instrumentType === 'INDEX';

// Unités adaptées
const currency = isCAC40Index ? 'pts' : (meta.currency || 'EUR');

// Tooltip personnalisé
formatter: function (params: any) {
    const unit = isCAC40Index ? 'points' : currency;
    return `Date: ${dataPoint.name}<br/>${isCAC40Index ? 'Indice' : 'Cours'}: ${value} ${unit}`;
}

// Style visuel différencié
itemStyle: {
    color: isCAC40Index ? '#dc2626' : '#3B82F6'  // Rouge vs Bleu
},
lineStyle: {
    width: isCAC40Index ? 3 : 2  // Plus épais pour l'indice
},
areaStyle: isCAC40Index ? { /* gradient rouge */ } : undefined
```

## 🏢 Actions Individuelles (ex: BNP.PA, AC.PA, CS.PA)

### Caractéristiques spécifiques :
- **Unité** : Euros (EUR) ou devise de cotation
- **Type** : EQUITY dans les métadonnées
- **Titre** : "Cours de Bourse - [Nom de l'entreprise]"
- **Couleur** : Bleu (#3B82F6) standard
- **Style** : Ligne fine, pas de zone colorée

## 🎯 Avantages de cette différenciation

1. **Clarté visuelle** : L'indice CAC 40 se distingue immédiatement des actions
2. **Unités correctes** : Évite la confusion entre points d'indice et prix en euros
3. **Contexte approprié** : Le titre et les tooltips reflètent le type d'instrument
4. **Cohérence** : Style uniforme pour chaque catégorie d'instrument

## 📈 Extensions possibles

- **Indices sectoriels** : Même traitement que le CAC 40
- **Devises** : Style et unités spécifiques (USD, GBP, etc.)
- **Matières premières** : Unités en tonnes, onces, barils, etc.
- **Cryptomonnaies** : Style et volatilité adaptés

Cette approche permet d'avoir des graphiques adaptés au contexte de chaque type d'instrument financier.
