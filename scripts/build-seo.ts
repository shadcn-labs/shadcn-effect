/**
 * Writes what search engines and link previews read into `public/`, as
 * shadcn-cssinjs serves it:
 * - `og.png` and `og/<path>.png`: a 1200×630 Open Graph image per page, the
 *   page's title and description on black between dashed guides, drawn with
 *   satori in Goeist;
 * - `favicon.ico`, `favicon-16x16.png`, `favicon-32x32.png`, `favicon-96x96.png`,
 *   `apple-touch-icon.png` and `android-chrome-*.png`, from `favicon.svg`;
 * - `robots.txt`, `sitemap.xml` and `manifest.webmanifest`.
 *
 * The site is prerendered, so the images are files instead of a route. Run by
 * `pnpm build`, after `pnpm registry:build`.
 */
import { readFileSync, rmSync } from "node:fs"
import { join } from "node:path"
import { Resvg } from "@resvg/resvg-js"
import satori from "satori"
import { decompress } from "wawoff2"
import { absolute, ogImagePath, SEO, STATIC_PAGES, THEME_COLORS } from "../src/seo/config.ts"
import { componentPages, guidePages, read, root, write } from "./docs-pages.ts"

interface Preview {
  readonly path: string
  readonly title: string
  readonly description: string
}

const previews: ReadonlyArray<Preview> = [
  STATIC_PAGES.home,
  STATIC_PAGES.sponsors,
  STATIC_PAGES.components,
  ...guidePages,
  ...componentPages
]

// --- Open Graph images ------------------------------------------------------------------------

const font = async (weight: "Regular") =>
  Buffer.from(await decompress(readFileSync(join(root, `node_modules/goeist/assets/goeist-sans/Goeist-${weight}.woff2`))))

// Regular only, as shadcn-cssinjs's live image renders: satori draws its title and description at 400.
const fonts = [{ name: "Goeist", data: await font("Regular"), weight: 400 as const, style: "normal" as const }]

/** The mark as the header draws it (`LogoMark`): the 24px path at stroke 2, in the brand's violet gradient. */
const mark = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><defs><linearGradient id="mark" x1="3" y1="21" x2="21" y2="3" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#A78BFA"/><stop offset="1" stop-color="#7C3AED"/></linearGradient></defs><path d="M21 12.43 12.43 21m6.86-18L3 19.29" stroke="url(#mark)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
const logo = `data:image/svg+xml;base64,${Buffer.from(mark).toString("base64")}`

type Node = { readonly type: string; readonly props: Record<string, unknown> }
const el = (type: string, style: Record<string, unknown>, children?: unknown, props: Record<string, unknown> = {}): Node => ({
  type,
  props: { ...props, style, ...(children === undefined ? {} : { children }) }
})

/** A solid 1px guide line, filled rather than bordered so satori draws exactly one pixel. */
const line = (style: Record<string, unknown>) => el("div", { display: "flex", position: "absolute", backgroundColor: "#44403c", ...style })

/** shadcn-cssinjs's `/og` image: solid guides 64px in, the title, the description in stone-400, the mark bottom right. */
const card = (preview: Preview) =>
  el("div", { display: "flex", width: "100%", height: "100%", background: "black", color: "white", fontFamily: "Goeist" }, [
    line({ top: 0, bottom: 0, left: 64, width: 1 }),
    line({ top: 0, bottom: 0, right: 64, width: 1 }),
    line({ left: 0, right: 0, top: 64, height: 1 }),
    line({ left: 0, right: 0, bottom: 64, height: 1 }),
    el("img", { position: "absolute", right: 96, bottom: 96, width: 48, height: 48 }, undefined, { src: logo, width: 48, height: 48 }),
    el("div", { display: "flex", flexDirection: "column", position: "absolute", top: 128, bottom: 128, left: 128, width: 896, justifyContent: "center" }, [
      el(
        "div",
        {
          display: "flex",
          flexGrow: 1,
          flexDirection: "column",
          justifyContent: "center",
          fontSize: preview.title.length > 20 ? 64 : 80,
          fontWeight: 400,
          letterSpacing: "-0.04em",
          lineHeight: 1.1
        },
        preview.title
      ),
      el("div", { display: "flex", flexGrow: 1, fontSize: 40, fontWeight: 400, lineHeight: 1.5, color: "#a8a29e" }, preview.description)
    ])
  ])

// satori draws text as paths, so resvg needs no fonts: loading the system's took over a second per image.
const png = (svg: string, width?: number) =>
  new Resvg(svg, {
    font: { loadSystemFonts: false },
    ...(width === undefined ? {} : { fitTo: { mode: "width" as const, value: width } })
  }).render().asPng()

rmSync(join(root, "public/og"), { recursive: true, force: true })
for (const preview of previews) {
  const svg = await satori(card(preview) as Parameters<typeof satori>[0], { width: 1200, height: 630, fonts })
  write(ogImagePath(preview.path), png(svg))
}

// --- Icons --------------------------------------------------------------------------------------

const favicon = read("public/favicon.svg")
const iconPng = (size: number) => png(favicon, size)

/** An ICO holding PNG images, which every browser reads. */
const ico = (images: ReadonlyArray<{ readonly size: number; readonly data: Uint8Array }>) => {
  const header = Buffer.alloc(6 + 16 * images.length)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(images.length, 4)
  let offset = header.length
  images.forEach(({ size, data }, index) => {
    const entry = 6 + 16 * index
    header.writeUInt8(size >= 256 ? 0 : size, entry)
    header.writeUInt8(size >= 256 ? 0 : size, entry + 1)
    header.writeUInt16LE(1, entry + 4)
    header.writeUInt16LE(32, entry + 6)
    header.writeUInt32LE(data.length, entry + 8)
    header.writeUInt32LE(offset, entry + 12)
    offset += data.length
  })
  return Buffer.concat([header, ...images.map(({ data }) => Buffer.from(data))])
}

write("favicon.ico", ico([16, 32, 48].map((size) => ({ size, data: iconPng(size) }))))
for (const size of [16, 32, 96]) write(`favicon-${size}x${size}.png`, iconPng(size))
write("apple-touch-icon.png", iconPng(180))
for (const size of [192, 512]) write(`android-chrome-${size}x${size}.png`, iconPng(size))

// --- robots.txt, sitemap.xml, manifest -----------------------------------------------------------

write(
  "robots.txt",
  ["User-agent: *", "Allow: /", "Content-Signal: ai-train=yes, search=yes, ai-input=yes", "", `Sitemap: ${absolute("/sitemap.xml")}`, ""].join("\n")
)

const today = new Date().toISOString().slice(0, 10)
const entry = (path: string, changefreq: string, priority: number) =>
  `  <url>\n    <loc>${absolute(path)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`

write(
  "sitemap.xml",
  [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    entry(STATIC_PAGES.home.path, "monthly", 1),
    entry(STATIC_PAGES.sponsors.path, "monthly", 0.5),
    ...guidePages.map((page) => entry(page.path, "weekly", page.path === "/docs/introduction" ? 0.9 : 0.8)),
    entry(STATIC_PAGES.components.path, "weekly", 0.8),
    ...componentPages.map((page) => entry(page.path, "weekly", 0.8)),
    `</urlset>`,
    ""
  ].join("\n")
)

write(
  "manifest.webmanifest",
  `${JSON.stringify(
    {
      background_color: THEME_COLORS.light,
      description: SEO.DESCRIPTION.LONG,
      display: "standalone",
      icons: [
        { sizes: "192x192", src: "/android-chrome-192x192.png", type: "image/png" },
        { sizes: "512x512", src: "/android-chrome-512x512.png", type: "image/png" }
      ],
      name: SEO.NAME,
      short_name: SEO.NAME,
      start_url: "/",
      theme_color: THEME_COLORS.light
    },
    null,
    2
  )}\n`
)

console.log(`seo: ${previews.length} Open Graph images, icons, robots.txt, sitemap.xml, manifest.webmanifest`)
