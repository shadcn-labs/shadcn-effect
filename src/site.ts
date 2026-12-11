/** The project's identity and outbound links, shared by every page's chrome, as on every Shadcn Labs site. */

export const SITE = {
  NAME: "shadcn-effect",
  AUTHOR: "Aniket Pawar"
} as const

export const GITHUB = {
  branch: "main",
  org: "shadcn-labs",
  repo: "shadcn-effect",
  user: "Aniket-508"
} as const

const githubUrl = `https://github.com/${GITHUB.org}/${GITHUB.repo}`

export const LINK = {
  DISCORD: "https://discord.gg/N6G36KhYK4",
  GITHUB: githubUrl,
  GITHUB_API: `https://api.github.com/repos/${GITHUB.org}/${GITHUB.repo}`,
  GITHUB_EDIT: `${githubUrl}/edit/${GITHUB.branch}`,
  PORTFOLIO: "https://aniketpawar.com",
  SHADCN_LABS: "https://shadcn-labs.com",
  X_SHADCN_LABS: "https://x.com/shadcnlabs",
  SHADCN_WEEKLY_LATEST_ISSUE: "https://www.shadcnweekly.com/issue/latest",
  SPONSOR: `https://github.com/sponsors/${GITHUB.user}`
} as const

export interface LabsNavLink {
  readonly href: string
  readonly name: string
  readonly description?: string
}

export const LABS_LATEST: LabsNavLink = {
  description: "Beautiful transitions, made simple",
  href: "https://transition-kit.space",
  name: "transition-kit"
}

export const LABS_NAV_SECTIONS: ReadonlyArray<{
  readonly id: "registries" | "templates" | "ports" | "skills"
  readonly title: string
  readonly items: ReadonlyArray<LabsNavLink>
}> = [
  {
    id: "registries",
    title: "Registries",
    items: [
      { href: "https://termcn.dev", name: "termcn" },
      { href: "https://framecn.dev", name: "framecn" },
      { href: "https://ogimagecn.com", name: "ogimagecn" },
      { href: "https://agentcn.run", name: "agentcn" },
      { href: "https://emailcn.run", name: "emailcn" },
      { href: "https://mcpcn.dev", name: "mcpcn" },
      { href: "https://pdfcn.dev", name: "pdfcn" },
      { href: "https://shadercn.run", name: "shadercn" },
      { href: "https://editorcn.vercel.app", name: "editorcn" },
      { href: "https://mdxcn.dev", name: "mdxcn" },
      { href: "https://snapcn.dev", name: "snapcn" },
      { href: "https://www.shadcn-form.com", name: "form-builder" },
      { href: "https://sensory-ui.com", name: "sensory-ui" },
      { href: "https://pinui.xyz", name: "pin-ui" }
    ]
  },
  {
    id: "templates",
    title: "Templates",
    items: [{ href: "https://startercn.vercel.app", name: "startercn" }]
  },
  {
    id: "ports",
    title: "Ports",
    items: [
      { href: "https://shadcn-cssinjs.com", name: "shadcn-cssinjs" },
      { href: "https://www.shadcn-remix.com", name: "shadcn-remix" }
    ]
  },
  {
    id: "skills",
    title: "Skills",
    items: [
      { href: "https://skills.sh/shadcn-labs/skills/launch-shadcn-registry", name: "launch-shadcn-registry" },
      { href: "https://skills.sh/shadcn-labs/skills/tailwind-to-stylex", name: "tailwind-to-stylex" },
      { href: "https://skills.sh/shadcn-labs/skills/mastra-file-agents", name: "mastra-file-agents" }
    ]
  }
]

/** Appends `utm_source` like the other Shadcn Labs sites do for outbound links. */
export const withUtm = (href: string): string => {
  const url = new URL(href)
  url.searchParams.set("utm_source", SITE.NAME)
  return url.href
}

/**
 * The project's colour. shadcn-vue is green, shadcn-svelte orange, the
 * Angular port red and shadcn-remix a rainbow; Effect's own brand is black
 * and white, as is shadcn/ui's, so this port is violet.
 */
export const BRAND_COLORS = ["#A78BFA", "#7C3AED"] as const
