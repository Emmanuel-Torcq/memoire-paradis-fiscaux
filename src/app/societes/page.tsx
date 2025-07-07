'use client';

import React, { useEffect, useState } from 'react';

interface Societe {
  nom: string;
  symbole: string;
}

const SocietesPage = () => {
  const [societes, setSocietes] = useState<Societe[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Méthode 1: Charger depuis le dossier public
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/societes.json');
        if (!response.ok) {
          throw new Error('Erreur lors du chargement des données');
        }
        const data = await response.json();
        // Trier par ordre alphabétique sur le nom
        const sortedData = data.sort((a: Societe, b: Societe) => 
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
        throw new Error('Erreur lors du chargement depuis l\'API');
      }
      const data = await response.json();
      // Trier par ordre alphabétique sur le nom
      const sortedData = data.sort((a: Societe, b: Societe) => 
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
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-lg">Chargement...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-red-500">Erreur: {error}</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Sociétés du CAC 40</h1>
        <button
          onClick={loadFromApi}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Recharger depuis l'API
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {societes.map((societe, index) => (
          <div key={index} className="border rounded-lg p-4 shadow-md hover:shadow-lg transition-shadow">
            <h2 className="font-semibold text-lg">{societe.nom}</h2>
            <p className="text-gray-600">Symbole: {societe.symbole}</p>
            <button
              onClick={() => window.open(`/cours-de-bourse?symbol=${societe.symbole}`, '_blank')}
              className="mt-2 px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600"
            >
              Voir le cours
            </button>
          </div>
        ))}
      </div>

      <div className="mt-8 p-4 bg-gray-100 rounded">
        <h3 className="font-semibold mb-2">Données JSON brutes:</h3>
        <pre className="text-sm overflow-auto max-h-96 bg-white p-3 rounded border">
          {JSON.stringify(societes, null, 2)}
        </pre>
      </div>
    </div>
  );
};

export default SocietesPage;
