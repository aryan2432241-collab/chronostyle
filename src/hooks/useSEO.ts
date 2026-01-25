import { useEffect } from 'react';

interface SEOProps {
  title: string;
  description?: string;
  url?: string;
  image?: string;
}

export const useSEO = ({ title, description, url, image }: SEOProps) => {
  useEffect(() => {
    // Update Title
    document.title = title;

    // Helper to update meta tags
    const updateMeta = (name: string, content: string) => {
      let element = document.head.querySelector(`meta[name="${name}"]`) || 
                    document.head.querySelector(`meta[property="${name}"]`);
      
      if (!element) {
        element = document.createElement('meta');
        if (name.startsWith('og:') || name.startsWith('twitter:')) {
          element.setAttribute('property', name);
        } else {
          element.setAttribute('name', name);
        }
        document.head.appendChild(element);
      }
      
      element.setAttribute('content', content);
    };

    if (description) {
      updateMeta('description', description);
      updateMeta('og:description', description);
      updateMeta('twitter:description', description);
    }

    updateMeta('og:title', title);
    updateMeta('twitter:title', title);
    
    if (url) {
      updateMeta('og:url', url);
      
      // Canonical link
      let canonical = document.head.querySelector('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.setAttribute('rel', 'canonical');
        document.head.appendChild(canonical);
      }
      canonical.setAttribute('href', url);
    }

    if (image) {
      updateMeta('og:image', image);
      updateMeta('twitter:image', image);
      updateMeta('twitter:card', 'summary_large_image');
    }

  }, [title, description, url, image]);
};
