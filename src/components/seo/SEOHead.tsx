import { Helmet } from 'react-helmet-async'
import { localBusinessSchema } from './schemas'
import type { Lang } from '../../i18n/translations'

const BASE_URL = 'https://bustan-energy.com'
const DEFAULT_OG_IMAGE = `${BASE_URL}/assets/images/og-default.jpg`

interface SEOHeadProps {
  /** Page title — will be appended with " | Bustan Energy" */
  title: string
  /** Meta description — aim for 150–160 characters */
  description: string
  /** Path without language prefix, e.g. "/services" or "/" */
  path: string
  /** Active language of this page (he → English meta; not a public SEO locale) */
  lang: Lang
  /** Enable a self-canonical Hebrew URL for pages with complete Hebrew content. */
  localizedHebrew?: boolean
  /**
   * Additional JSON-LD schema objects to inject alongside the always-present
   * LocalBusiness schema.  Pass a single object or an array.
   */
  schema?: object | object[]
  /** Absolute URL to the Open Graph image (1200×630). Falls back to default OG image. */
  ogImage?: string
  /** og:image:alt. Defaults to the title prop (brand suffix is not included). */
  ogImageAlt?: string
  /** Set to true on blog post pages to use og:type="article" */
  isArticle?: boolean
  /** Robots directive. Defaults to "index, follow". */
  robots?: string
  /**
   * The page body is English in every language route (no Thai translation yet).
   * Canonicalises /th renders to the English URL and omits the th/he alternates,
   * so Google does not see a Thai URL that serves English duplicate content.
   */
  englishOnly?: boolean
}

/**
 * SEOHead — drop into any page component to handle all head meta requirements:
 * - Title + description
 * - Canonical + hreflang alternate links (en / th / x-default)
 * - Open Graph + Twitter Card tags
 * - JSON-LD structured data (LocalBusiness always included)
 *
 * @example
 * <SEOHead
 *   title="Solar Panel Installation Ko Phangan"
 *   description="Bustan Energy installs residential and commercial solar..."
 *   path="/services"
 *   lang="en"
 *   schema={serviceSchema('en')}
 * />
 */
export function SEOHead({
  title,
  description,
  path,
  lang,
  localizedHebrew = false,
  schema,
  ogImage,
  ogImageAlt,
  isArticle = false,
  robots = 'index, follow',
  englishOnly = false,
}: SEOHeadProps) {
  // Language-prefixed URLs drop the root slash: /th, not /th/ (only /th is a prerendered route)
  const prefixedPath = path === '/' ? '' : path
  const enUrl = `${BASE_URL}${path}`
  const thUrl = `${BASE_URL}/th${prefixedPath}`
  const heUrl = `${BASE_URL}/he${prefixedPath}`
  // Canonical is the language-specific URL for this render
  const canonicalUrl = englishOnly ? enUrl : lang === 'th' ? thUrl : lang === 'he' && localizedHebrew ? heUrl : enUrl

  // Some titles already carry the brand; never print it twice
  const pageTitle = title.includes('Bustan Energy') ? title : `${title} | Bustan Energy`
  const ogImageUrl = ogImage ?? DEFAULT_OG_IMAGE
  const ogLocale = englishOnly ? 'en_US' : lang === 'th' ? 'th_TH' : lang === 'he' && localizedHebrew ? 'he_IL' : 'en_US'
  const ogType = isArticle ? 'article' : 'website'

  // Always inject LocalBusiness; merge with any page-specific schemas
  const localBusiness = localBusinessSchema(lang)
  const extraSchemas = Array.isArray(schema) ? schema : schema ? [schema] : []
  const allSchemas = [localBusiness, ...extraSchemas]
  // Single schema → emit as object; multiple → emit as @graph array for cleanliness
  const schemaOutput =
    allSchemas.length === 1
      ? allSchemas[0]
      : {
          '@context': 'https://schema.org',
          '@graph': allSchemas,
        }

  return (
    <Helmet>
      {/* Document language */}
      <html lang={lang} dir={lang === 'he' ? 'rtl' : 'ltr'} />

      {/* Core meta */}
      <title>{pageTitle}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={robots} />

      {/* Canonical + hreflang */}
      <link rel="canonical" href={canonicalUrl} />
      <link rel="alternate" hrefLang="en" href={enUrl} />
      {!englishOnly && <link rel="alternate" hrefLang="th" href={thUrl} />}
      {localizedHebrew && !englishOnly && <link rel="alternate" hrefLang="he" href={heUrl} />}
      <link rel="alternate" hrefLang="x-default" href={enUrl} />

      {/* Open Graph */}
      <meta property="og:type" content={ogType} />
      <meta property="og:site_name" content="Bustan Energy" />
      <meta property="og:locale" content={ogLocale} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={pageTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={ogImageUrl} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={ogImageAlt ?? title} />

      {/* Twitter / X Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={pageTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImageUrl} />

      {/* JSON-LD structured data */}
      <script type="application/ld+json">{JSON.stringify(schemaOutput, null, 0)}</script>
    </Helmet>
  )
}
