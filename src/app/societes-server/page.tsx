import path from 'path';
import { promises as fs } from 'fs';

interface Societe {
  nom: string;
  symbole: string;
}

// Server Component - exécuté côté serveur
async function getSocietes(): Promise<Societe[]> {
  const jsonDirectory = path.join(process.cwd(), 'public');
  const fileContents = await fs.readFile(jsonDirectory + '/societes.json', 'utf8');
  return JSON.parse(fileContents);
}

const SocietesServerPage = async () => {
  const societes = await getSocietes();

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">Sociétés du CAC 40 (Server Component)</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {societes.map((societe, index) => (
          <div key={index} className="border rounded-lg p-4 shadow-md">
            <h2 className="font-semibold text-lg">{societe.nom}</h2>
            <p className="text-gray-600">Symbole: {societe.symbole}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 p-4 bg-gray-100 rounded">
        <h3 className="font-semibold mb-2">Données JSON:</h3>
        <pre className="text-sm overflow-auto max-h-96 bg-white p-3 rounded border">
          {JSON.stringify(societes, null, 2)}
        </pre>
      </div>
    </div>
  );
};

export default SocietesServerPage;
