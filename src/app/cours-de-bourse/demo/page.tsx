'use client';

import React, { useState } from 'react';
import ChartViewer from '../page';

const symbols = [
    { code: 'BNP.PA', name: 'BNP Paribas' },
    { code: 'ACA.PA', name: 'Crédit Agricole' },
    { code: 'SAN.PA', name: 'Sanofi' },
    { code: 'TTE.PA', name: 'TotalEnergies' },
    { code: 'OR.PA', name: "L'Oréal" }
];

export default function StockSelectorDemo() {
    const [selectedSymbol, setSelectedSymbol] = useState('BNP.PA');

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold text-center mb-8">
                Cours de Bourse - Sélecteur d'Actions
            </h1>
            
            <div className="mb-6">
                <label htmlFor="symbol-select" className="block text-sm font-medium text-gray-700 mb-2">
                    Choisir une action :
                </label>
                <select
                    id="symbol-select"
                    value={selectedSymbol}
                    onChange={(e) => setSelectedSymbol(e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                >
                    {symbols.map((symbol) => (
                        <option key={symbol.code} value={symbol.code}>
                            {symbol.name} ({symbol.code})
                        </option>
                    ))}
                </select>
            </div>

            <ChartViewer symbol={selectedSymbol} />
        </div>
    );
}
