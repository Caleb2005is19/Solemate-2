import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { PromoCampaign } from '../services/types';
import {
  CANONICAL_ORIGIN,
  buildCanonicalUrl,
  resolveAbsoluteUrl,
  safeJsonLdStringify,
} from '../utils/seoConfig';
import { isPromoActiveNow } from '../utils/promoHelpers';

interface SEOProps {
  title?: string;
  rawTitle?: string;
  description?: string;
  canonical?: string;
  canonicalPath?: string;
  ogImage?: string;
  ogType?: 'website' | 'product' | 'article';
  noindex?: boolean;
  schemaData?: object | object[];
  promotions?: PromoCampaign[];
}

const DEFAULT_DESCRIPTION =
  'Explore sneakers, running shoes, boots, and casual footwear at Solemate Kenya. Shop online with M-Pesa checkout and Nairobi & countrywide Kenya delivery.';

export function SEO({
  title,
  rawTitle,
  description,
  canonical,
  canonicalPath,
  ogImage,
  ogType = 'website',
  noindex = false,
  schemaData,
  promotions = [],
}: SEOProps) {
  const location = useLocation();
  const siteName = 'Solemate Kenya';

  React.useEffect(() => {
    document.querySelectorAll('[data-ssr-seo="true"]').forEach((el) => el.remove());
  }, [location.pathname]);

  const fullTitle = rawTitle
    ? rawTitle
    : title
      ? `${title} | ${siteName}`
      : 'Solemate Kenya | Shop Sneakers & Footwear Online';

  const metaDescription = (description || DEFAULT_DESCRIPTION).trim();

  const resolvedCanonical = canonical
    ? canonical
    : buildCanonicalUrl(canonicalPath ?? location.pathname);

  const resolvedOgImage =
    resolveAbsoluteUrl(ogImage) || `${CANONICAL_ORIGIN}/logo.svg`;

  const robotsContent = noindex
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  const schemas: object[] = Array.isArray(schemaData)
    ? schemaData.filter(Boolean)
    : schemaData
      ? [schemaData]
      : [];

  const activePromoSchemas =
    !noindex && promotions.length > 0
      ? promotions
          .filter((p) => isPromoActiveNow(p))
          .map((p) => ({
            '@context': 'https://schema.org',
            '@type': 'SaleEvent',
            name: p.title,
            description:
              p.subtitle ||
              `${p.badgeText || 'Special Offer'}${p.couponCode ? `: Code ${p.couponCode}` : ''}`,
            ...(p.startDate ? { startDate: p.startDate } : {}),
            ...(p.endDate ? { endDate: p.endDate } : {}),
            eventAttendanceMode:
              'https://schema.org/OnlineEventAttendanceMode',
            eventStatus: 'https://schema.org/EventScheduled',
            location: {
              '@type': 'VirtualLocation',
              url: p.link
                ? resolveAbsoluteUrl(p.link) || `${CANONICAL_ORIGIN}/shop`
                : `${CANONICAL_ORIGIN}/shop`,
            },
            organizer: {
              '@type': 'Organization',
              name: siteName,
              url: CANONICAL_ORIGIN,
            },
          }))
      : [];

  return (
    <Helmet>
      <html lang="en" />
      <title>{fullTitle}</title>
      <meta name="description" content={metaDescription} />
      <meta name="robots" content={robotsContent} />
      {!noindex && <link rel="canonical" href={resolvedCanonical} />}

      {/* Open Graph */}
      <meta property="og:locale" content="en_KE" />
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDescription} />
      <meta property="og:url" content={resolvedCanonical} />
      <meta property="og:site_name" content={siteName} />
      <meta property="og:image" content={resolvedOgImage} />

      {/* Twitter */}
      <meta
        name="twitter:card"
        content={ogImage ? 'summary_large_image' : 'summary'}
      />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={metaDescription} />
      <meta name="twitter:image" content={resolvedOgImage} />

      {/* Structured Data (JSON-LD) */}
      {!noindex &&
        schemas.map((schema, idx) => (
          <script
            key={`jsonld-${idx}`}
            type="application/ld+json"
          >
            {safeJsonLdStringify(schema)}
          </script>
        ))}

      {/* Active Promotional SaleEvents */}
      {activePromoSchemas.map((promoSchema, idx) => (
        <script
          key={`promo-schema-${idx}`}
          type="application/ld+json"
        >
          {safeJsonLdStringify(promoSchema)}
        </script>
      ))}
    </Helmet>
  );
}
