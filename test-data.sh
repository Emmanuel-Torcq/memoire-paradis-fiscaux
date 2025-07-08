#!/bin/bash

echo "🧪 Test de l'accès aux données boursières"
echo "========================================="

# Tester l'accès aux principales sociétés
symbols=("BNP.PA" "AC.PA" "CS.PA")

for symbol in "${symbols[@]}"; do
    echo "📊 Test pour $symbol..."
    
    # Tester l'accès HTTP
    if curl -s "http://localhost:3001/cours-de-bourse-data/$symbol.json" | grep -q "chart"; then
        echo "✅ $symbol.json accessible"
        
        # Extraire quelques infos
        currency=$(curl -s "http://localhost:3001/cours-de-bourse-data/$symbol.json" | jq -r '.chart.result[0].meta.currency // "N/A"')
        longName=$(curl -s "http://localhost:3001/cours-de-bourse-data/$symbol.json" | jq -r '.chart.result[0].meta.longName // "N/A"')
        dataPoints=$(curl -s "http://localhost:3001/cours-de-bourse-data/$symbol.json" | jq -r '.chart.result[0].timestamp | length')
        
        echo "   - Nom: $longName"
        echo "   - Devise: $currency"
        echo "   - Points de données: $dataPoints"
    else
        echo "❌ $symbol.json non accessible"
    fi
    echo ""
done

echo "🚀 Test terminé!"
