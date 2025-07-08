import { promises as fs } from 'fs';
import path from 'path';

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
        <div className='container mx-auto p-4'>
            <h1 className='mb-6 text-3xl font-bold'>Sociétés du CAC 40 (Server Component)</h1>

            <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'>
                {societes.map((societe, index) => (
                    <div key={index} className='rounded-lg border p-4 shadow-md'>
                        <h2 className='text-lg font-semibold'>{societe.nom}</h2>
                        <p className='text-gray-600'>Symbole: {societe.symbole}</p>
                    </div>
                ))}
            </div>

            <div className='mt-8 rounded bg-gray-100 p-4'>
                <h3 className='mb-2 font-semibold'>Données JSON:</h3>
                <pre className='max-h-96 overflow-auto rounded border bg-white p-3 text-sm'>
                    {JSON.stringify(societes, null, 2)}
                </pre>
            </div>
        </div>
    );
};

export default SocietesServerPage;
