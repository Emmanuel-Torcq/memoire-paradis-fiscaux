import { useEffect } from 'react';

/**
 * Hook personnalisé pour gérer les métadonnées dynamiques côté client
 * Utile pour les composants avec 'use client' qui ne peuvent pas exporter metadata
 */
export const usePageMetadata = (title: string, description: string, keywords: string[]) => {
    useEffect(() => {
        // Mettre à jour le titre
        document.title = title;
        
        // Fonction pour mettre à jour ou créer une meta tag
        const updateMetaTag = (name: string, content: string, property?: string) => {
            let metaTag = document.querySelector(`meta[${property ? 'property' : 'name'}="${property || name}"]`);
            if (!metaTag) {
                metaTag = document.createElement('meta');
                if (property) {
                    metaTag.setAttribute('property', property);
                } else {
                    metaTag.setAttribute('name', name);
                }
                document.head.appendChild(metaTag);
            }
            metaTag.setAttribute('content', content);
        };

        // Métadonnées SEO standard
        updateMetaTag('description', description);
        updateMetaTag('keywords', keywords.join(', '));
        updateMetaTag('author', 'Étudiant HEI - Emmanuel Torcq - 5ème année');
        
        // URL de l'image pour les métadonnées sociales
        const imageUrl = `${window.location.origin}/images/money.png`;
        
        // Open Graph
        updateMetaTag('', title, 'og:title');
        updateMetaTag('', description, 'og:description');
        updateMetaTag('', 'article', 'og:type');
        updateMetaTag('', 'fr_FR', 'og:locale');
        updateMetaTag('', 'Mémoire Paradis Fiscaux', 'og:site_name');
        updateMetaTag('', imageUrl, 'og:image');
        updateMetaTag('', 'Image représentant l\'analyse financière et les paradis fiscaux', 'og:image:alt');
        updateMetaTag('', window.location.href, 'og:url');
        
        // Twitter Card
        updateMetaTag('twitter:card', 'summary_large_image');
        updateMetaTag('twitter:title', title);
        updateMetaTag('twitter:description', description);
        updateMetaTag('twitter:image', imageUrl);
        updateMetaTag('twitter:image:alt', 'Analyse financière - Mémoire Paradis Fiscaux');
        
        // Robots
        updateMetaTag('robots', 'index, follow');
        updateMetaTag('googlebot', 'index, follow, max-image-preview:large, max-snippet:-1');
    }, [title, description, keywords]);
};
