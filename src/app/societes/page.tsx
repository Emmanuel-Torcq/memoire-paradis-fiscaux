'use client';

import React, { useEffect, useState } from 'react';

import { RefreshCw } from 'lucide-react';

interface Societe {
    nom: string;
    symbole: string;
}

const SocietesPage = () => {
    const [societes, setSocietes] = useState<Societe[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [cac40Index, setCac40Index] = useState<Societe | null>(null);

    // Méthode 1: Charger depuis le dossier public
    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await fetch('/societes.json');
                if (!response.ok) {
                    throw new Error('Erreur lors du chargement des données');
                }
                const data = await response.json();

                // Séparer l'indice CAC 40 des autres sociétés
                const cac40 = data.find((item: Societe) => item.symbole === '^FCHI');
                const otherSocietes = data.filter((item: Societe) => item.symbole !== '^FCHI');

                if (cac40) {
                    setCac40Index(cac40);
                }

                // Trier par ordre alphabétique sur le nom
                const sortedData = otherSocietes.sort((a: Societe, b: Societe) =>
                    a.nom.localeCompare(b.nom, 'fr', { sensitivity: 'base' })
                );
                setSocietes(sortedData);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Erreur inconnue');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    // Méthode alternative: Charger depuis l'API route
    const loadFromApi = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/societes');
            if (!response.ok) {
                throw new Error("Erreur lors du chargement depuis l'API");
            }
            const data = await response.json();

            // Séparer l'indice CAC 40 des autres sociétés
            const cac40 = data.find((item: Societe) => item.symbole === '^FCHI');
            const otherSocietes = data.filter((item: Societe) => item.symbole !== '^FCHI');

            if (cac40) {
                setCac40Index(cac40);
            }

            // Trier par ordre alphabétique sur le nom
            const sortedData = otherSocietes.sort((a: Societe, b: Societe) =>
                a.nom.localeCompare(b.nom, 'fr', { sensitivity: 'base' })
            );
            setSocietes(sortedData);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erreur inconnue');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className='flex min-h-screen items-center justify-center'>
                <div className='text-lg'>Chargement...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className='flex min-h-screen items-center justify-center'>
                <div className='text-red-500'>Erreur: {error}</div>
            </div>
        );
    }

    return (
        <div className='container mx-auto p-4'>
            <div className='mb-6 flex items-center justify-between'>
                <h1 className='text-3xl font-bold'>Indice CAC 40 et Sociétés</h1>
                <button
                    onClick={loadFromApi}
                    className='flex items-center gap-2 rounded bg-blue-500 px-4 py-2 text-white transition-colors hover:bg-blue-600 disabled:opacity-50'
                    disabled={loading}>
                    <RefreshCw className={`h-4 w-4 text-white ${loading ? 'animate-spin' : ''}`} />
                    {loading ? 'Chargement...' : 'Rafraîchir'}
                </button>
            </div>

            {/* Section mise en avant pour l'indice CAC 40 */}
            {cac40Index && (
                <div className='mb-8'>
                    <h2 className='mb-4 text-2xl font-bold text-blue-600'>📊 Indice CAC 40</h2>
                    <div className='rounded-lg border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 p-6 shadow-lg'>
                        <div className='flex items-center justify-between'>
                            <div>
                                <h3 className='text-xl font-bold text-blue-800'>{cac40Index.nom}</h3>
                                <p className='font-medium text-blue-600'>Symbole: {cac40Index.symbole}</p>
                                <p className='mt-2 text-sm text-gray-600'>
                                    L'indice de référence de la Bourse de Paris regroupant les 40 plus grandes
                                    capitalisations boursières françaises.
                                </p>
                            </div>
                        </div>
                        <div className='mt-4 flex flex-wrap gap-3'>
                            <button
                                onClick={() => window.open(`/cours-de-bourse?symbol=${cac40Index.symbole}`, '_blank')}
                                className='rounded-lg bg-blue-600 px-4 py-2 font-medium text-white shadow-md transition-colors hover:bg-blue-700'>
                                📈 Voir l'évolution
                            </button>
                            <button
                                onClick={() =>
                                    window.open(`/cours-de-bourse/candlestick?symbol=${cac40Index.symbole}`, '_blank')
                                }
                                className='rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white shadow-md transition-colors hover:bg-indigo-700'>
                                🕯️ Graphique Chandelier
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Section des sociétés */}
            <div className='mb-4'>
                <h2 className='text-2xl font-bold text-gray-800'>🏢 Sociétés du CAC 40</h2>
                <p className='mt-1 text-gray-600'>{societes.length} sociétés</p>
            </div>

            <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'>
                {societes.map((societe, index) => (
                    <div key={index} className='rounded-lg border p-4 shadow-md transition-shadow hover:shadow-lg'>
                        <h2 className='text-lg font-semibold'>{societe.nom}</h2>
                        <p className='text-gray-600'>Symbole: {societe.symbole}</p>
                        <div className='mt-3 flex flex-wrap gap-2'>
                            <button
                                onClick={() => window.open(`/cours-de-bourse?symbol=${societe.symbole}`, '_blank')}
                                className='rounded bg-green-500 px-3 py-1 text-sm text-white transition-colors hover:bg-green-600'>
                                Voir le cours
                            </button>
                            <button
                                onClick={() =>
                                    window.open(`/cours-de-bourse/candlestick?symbol=${societe.symbole}`, '_blank')
                                }
                                className='rounded bg-orange-500 px-3 py-1 text-sm text-white transition-colors hover:bg-orange-600'>
                                Graph Candle
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* <div className='mt-8 rounded bg-gray-100 p-4'>
                <h3 className='mb-2 font-semibold'>Données JSON brutes:</h3>
                <pre className='max-h-96 overflow-auto rounded border bg-white p-3 text-sm'>
                    {JSON.stringify(societes, null, 2)}
                </pre>
            </div> */}
        </div>
    );
};

export default SocietesPage;
