import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  noIndex?: boolean;
}

export const SEO: React.FC<SEOProps> = ({
  title,
  description,
  keywords,
  image = '/chronostyle-logo.svg',
  url,
  noIndex = false
}) => {
  const siteTitle = 'ChronoStyle | Luxury, Analog & Digital Watches';
  const defaultDescription = "ChronoStyle is India's trusted online watch store for luxury watches, classic analog timepieces, and rugged digital watches. Authentic craftsmanship, honest prices, fast delivery and easy returns.";
  const fullTitle = title ? `${title} | ChronoStyle` : siteTitle;
  const fullUrl = url ? `https://chronostyle.in${url}` : 'https://chronostyle.in';
  const fullImage = image.startsWith('http') ? image : `https://chronostyle.in${image}`;

  return (
    <Helmet>
      {/* Standard Metadata */}
      <title>{fullTitle}</title>
      <meta name="description" content={description || defaultDescription} />
      {keywords && <meta name="keywords" content={keywords} />}
      <link rel="canonical" href={fullUrl} />
      {noIndex && <meta name="robots" content="noindex, nofollow" />}

      {/* Open Graph / Facebook */}
      <meta property="og:type" content="website" />
      <meta property="og:url" content={fullUrl} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description || defaultDescription} />
      <meta property="og:image" content={fullImage} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={fullUrl} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description || defaultDescription} />
      <meta name="twitter:image" content={fullImage} />
    </Helmet>
  );
};
