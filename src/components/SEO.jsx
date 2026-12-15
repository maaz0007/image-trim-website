import React from 'react';
import { Helmet } from 'react-helmet-async';
import {
  SITE_URL,
  SITE_NAME,
  DEFAULT_OG_IMAGE,
  TWITTER_HANDLE,
  DEFAULT_SEO,
  GLOBAL_ORGANIZATION_SCHEMA,
  GLOBAL_WEBSITE_SCHEMA,
  HOME_WEB_APP_SCHEMA,
} from '../seo/seoConfig';

/**
 * Reusable Technical SEO, AEO & GEO Component
 * Outputs canonical links, Open Graph, Twitter Cards, and clean Schema.org @graph JSON-LD.
 */
export default function SEO({
  title,
  description,
  canonical,
  keywords,
  ogImage,
  ogType = 'website',
  noindex = false,
  isHome = false,
  lang = 'en',
  breadcrumbs,
  toolName,
  toolCategory,
  howToSteps,
  faqList,
}) {
  const pageTitle = title || DEFAULT_SEO.title;
  const pageDescription = description || DEFAULT_SEO.description;
  const pageKeywords = keywords || DEFAULT_SEO.keywords;

  // Enforce self-referencing canonical URL under https://www.imagetrim.in
  const canonicalUrl = canonical
    ? canonical.startsWith('http')
      ? canonical
      : `${SITE_URL}${canonical === '/' ? '/' : canonical.startsWith('/') ? canonical : `/${canonical}`}`
    : `${SITE_URL}/`;

  const fullOgImage = ogImage
    ? ogImage.startsWith('http')
      ? ogImage
      : `${SITE_URL}${ogImage.startsWith('/') ? ogImage : `/${ogImage}`}`
    : DEFAULT_OG_IMAGE;

  const robotsDirective = noindex
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  // Build Schema.org @graph strictly per route without unverified ratings or deprecated schemas
  const graphNodes = [];

  if (isHome) {
    graphNodes.push(GLOBAL_ORGANIZATION_SCHEMA, GLOBAL_WEBSITE_SCHEMA, HOME_WEB_APP_SCHEMA);
  } else {
    if (toolName) {
      graphNodes.push({
        '@type': 'SoftwareApplication',
        '@id': `${canonicalUrl}#software`,
        name: toolName,
        url: canonicalUrl,
        applicationCategory: toolCategory || 'MultimediaApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript and HTML5 Canvas',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'INR',
        },
        description: pageDescription,
      });

      const resolvedHowTo =
        howToSteps && howToSteps.length > 0
          ? howToSteps
          : [
              {
                name: 'Upload or paste your file',
                text: `Drop your image or PDF into ${toolName} directly in your browser with zero server uploads.`,
              },
              {
                name: 'Choose target dimensions, KB size, or format',
                text: 'Pick a preset or enter custom settings in the side panel with live preview feedback.',
              },
              {
                name: 'Download cleanly on your device',
                text: 'Save the finished output immediately with no signup and no watermarks.',
              },
            ];

      graphNodes.push({
        '@type': 'HowTo',
        '@id': `${canonicalUrl}#howto`,
        name: `How to use ${toolName}`,
        description: pageDescription,
        totalTime: 'PT1M',
        step: resolvedHowTo.map((stepItem, idx) => ({
          '@type': 'HowToStep',
          position: idx + 1,
          name: stepItem.name,
          text: stepItem.text,
        })),
      });
    }

    if (breadcrumbs && breadcrumbs.length > 0) {
      graphNodes.push({
        '@type': 'BreadcrumbList',
        '@id': `${canonicalUrl}#breadcrumb`,
        itemListElement: breadcrumbs.map((crumb, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: crumb.name,
          item: crumb.item.startsWith('http')
            ? crumb.item
            : `${SITE_URL}${crumb.item === '/' ? '/' : crumb.item}`,
        })),
      });
    }
  }

  // Only emit FAQPage schema when visible FAQs are rendered on the page
  if (faqList && faqList.length > 0) {
    graphNodes.push({
      '@type': 'FAQPage',
      '@id': `${canonicalUrl}#faq`,
      mainEntity: faqList.map((faq) => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.a,
        },
      })),
    });
  }

  const jsonLdGraph = {
    '@context': 'https://schema.org',
    '@graph': graphNodes,
  };

  return (
    <Helmet>
      <html lang={lang} />
      <title>{pageTitle}</title>
      <meta name="description" content={pageDescription} />
      {pageKeywords && <meta name="keywords" content={pageKeywords} />}
      <meta name="author" content={SITE_NAME} />
      <meta name="robots" content={robotsDirective} />
      <meta name="googlebot" content={robotsDirective} />
      <meta name="theme-color" content="#181e15" />
      <link rel="canonical" href={canonicalUrl} />

      {/* Open Graph */}
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={pageTitle} />
      <meta property="og:description" content={pageDescription} />
      <meta property="og:image" content={fullOgImage} />
      <meta property="og:locale" content={lang === 'hi' ? 'hi_IN' : 'en_IN'} />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      {TWITTER_HANDLE && <meta name="twitter:site" content={TWITTER_HANDLE} />}
      <meta name="twitter:url" content={canonicalUrl} />
      <meta name="twitter:title" content={pageTitle} />
      <meta name="twitter:description" content={pageDescription} />
      <meta name="twitter:image" content={fullOgImage} />

      {/* Clean Schema.org @graph JSON-LD */}
      <script type="application/ld+json">{JSON.stringify(jsonLdGraph)}</script>
    </Helmet>
  );
}
