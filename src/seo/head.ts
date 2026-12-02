import { Head } from "effect/ui"
import { HtmlHead } from "effect/ui/html"
import { absolute, ogImagePath, SEO } from "#site/seo/config"

/**
 * The site's head, under every page's: the default title and its template,
 * the description and authorship, the Open Graph and X card defaults, and the
 * WebSite, SoftwareSourceCode and Organization JSON-LD. A page's entries win
 * over these, one identity at a time.
 */
export const siteHead = (options: { readonly notFound: boolean }) => [
  HtmlHead.lang("en"),
  Head.title(options.notFound ? `Page not found | ${SEO.NAME}` : `${SEO.NAME} - ${SEO.DESCRIPTION.SHORT}`),
  ...(options.notFound ? [HtmlHead.meta({ name: "robots", content: "noindex, nofollow" })] : []),
  Head.titleTemplate((title) => `${title} | ${SEO.NAME}`),
  HtmlHead.meta({ name: "description", content: SEO.DESCRIPTION.LONG }),
  HtmlHead.meta({ name: "keywords", content: SEO.KEYWORDS.join(", ") }),
  HtmlHead.meta({ name: "author", content: SEO.AUTHOR.NAME }),
  HtmlHead.link({ rel: "author", href: SEO.AUTHOR.URL }),
  HtmlHead.meta({ name: "creator", content: SEO.AUTHOR.NAME }),
  HtmlHead.meta({ name: "publisher", content: SEO.AUTHOR.NAME }),
  HtmlHead.meta({ name: "application-name", content: SEO.NAME }),
  HtmlHead.meta({ name: "category", content: "technology" }),
  HtmlHead.meta({ name: "apple-mobile-web-app-capable", content: "yes" }),
  HtmlHead.meta({ name: "apple-mobile-web-app-title", content: SEO.NAME }),
  HtmlHead.meta({ name: "apple-mobile-web-app-status-bar-style", content: "default" }),
  HtmlHead.meta({ property: "og:site_name", content: SEO.NAME }),
  HtmlHead.meta({ property: "og:locale", content: "en_US" }),
  HtmlHead.meta({ name: "twitter:card", content: "summary_large_image" }),
  HtmlHead.meta({ name: "twitter:site", content: SEO.AUTHOR.TWITTER }),
  HtmlHead.meta({ name: "twitter:creator", content: SEO.AUTHOR.TWITTER }),
  HtmlHead.jsonLd({
    "@context": "https://schema.org",
    "@type": "WebSite",
    description: SEO.DESCRIPTION.LONG,
    inLanguage: "en-US",
    name: SEO.NAME,
    url: SEO.ORIGIN
  }, { key: "website" }),
  HtmlHead.jsonLd({
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    applicationCategory: "DeveloperApplication",
    author: { "@type": "Person", name: SEO.AUTHOR.NAME, url: SEO.AUTHOR.URL },
    codeRepository: SEO.GITHUB,
    description: SEO.DESCRIPTION.LONG,
    isAccessibleForFree: true,
    keywords: [...SEO.KEYWORDS],
    license: SEO.LICENSE,
    maintainer: { "@type": "Person", name: SEO.AUTHOR.NAME, url: SEO.AUTHOR.URL },
    name: SEO.NAME,
    offers: { "@type": "Offer", availability: "https://schema.org/InStock", price: "0", priceCurrency: "USD" },
    programmingLanguage: ["TypeScript", "Effect"],
    runtimePlatform: "Browser",
    url: SEO.ORIGIN
  }, { key: "software" }),
  HtmlHead.jsonLd({
    "@context": "https://schema.org",
    "@type": "Organization",
    founder: { "@type": "Person", name: SEO.AUTHOR.NAME, url: SEO.AUTHOR.URL },
    logo: absolute(ogImagePath("/")),
    name: SEO.NAME,
    sameAs: [SEO.GITHUB, SEO.AUTHOR.URL, SEO.X],
    url: SEO.ORIGIN
  }, { key: "organization" })
]

export interface PageSeo {
  /** The page's own title; the template adds the site's name. Leave it out for the site's default title. */
  readonly title?: string | undefined
  readonly description: string
  /** The page's path, such as `/docs/installation`. */
  readonly path: string
  readonly ogType?: "website" | "article" | undefined
  readonly noIndex?: boolean | undefined
}

/**
 * A page's title, description, canonical URL, Open Graph and X card, as
 * shadcn-cssinjs's `createPageMetadata`. A docs page also links its Markdown.
 */
export const pageHead = (page: PageSeo) => {
  const url = absolute(page.path)
  const image = absolute(ogImagePath(page.path))
  const title = page.title ?? SEO.NAME
  const docs = page.path.startsWith("/docs/")
  return [
    ...(page.title === undefined ? [] : [Head.title(page.title)]),
    HtmlHead.meta({ name: "description", content: page.description }),
    HtmlHead.link({ rel: "canonical", href: url }),
    ...(docs ? [HtmlHead.link({ rel: "alternate", type: "text/markdown", href: `${page.path}.md` })] : []),
    HtmlHead.meta({ property: "og:title", content: title }),
    HtmlHead.meta({ property: "og:description", content: page.description }),
    HtmlHead.meta({ property: "og:url", content: url }),
    HtmlHead.meta({ property: "og:type", content: page.ogType ?? "website" }),
    HtmlHead.meta({ property: "og:image", content: image }),
    HtmlHead.meta({ property: "og:image:width", content: "1200" }),
    HtmlHead.meta({ property: "og:image:height", content: "630" }),
    HtmlHead.meta({ property: "og:image:alt", content: title }),
    HtmlHead.meta({ name: "twitter:title", content: title }),
    HtmlHead.meta({ name: "twitter:description", content: page.description }),
    HtmlHead.meta({ name: "twitter:image", content: image }),
    ...(page.noIndex === true ? [HtmlHead.meta({ name: "robots", content: "noindex, nofollow" })] : [])
  ]
}

/** A BreadcrumbList for the page's place in the site: `[{ name: "Home", path: "/" }, …]`. */
export const breadcrumbs = (trail: ReadonlyArray<{ readonly name: string; readonly path: string }>) =>
  HtmlHead.jsonLd({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((step, index) => ({
      "@type": "ListItem",
      item: absolute(step.path),
      name: step.name,
      position: index + 1
    }))
  }, { key: "breadcrumbs" })

const docsTrail = [{ name: "Home", path: "/" }, { name: "Docs", path: "/docs/introduction" }]

/** The breadcrumbs of a docs page: Home, Docs, then its section, if any, and itself. */
export const docsBreadcrumbs = (title: string, path: string, section?: { readonly name: string; readonly path: string }) =>
  breadcrumbs(
    path === "/docs/introduction"
      ? [{ name: "Home", path: "/" }, { name: title, path }]
      : [...docsTrail, ...(section === undefined ? [] : [section]), { name: title, path }]
  )
