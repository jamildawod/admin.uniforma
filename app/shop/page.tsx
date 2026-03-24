import { API_URL } from "@/lib/api"
import { ShopFilters } from "@/components/ShopFilters"

// Human-readable display names for sector slugs.
const SECTOR_NAMES: Record<string, string> = {
  dental: "Dental",
  djursjukvard: "Djursjukvård",
  beauty: "Skönhet & Hälsa",
  vard: "Vård & Omsorg",
  stad: "Städ & Service",
  kok: "Kök & Restaurang",
}

async function getProducts(sector?: string, category?: string) {
  try {
    const params = new URLSearchParams()
    params.set("limit", "200")

    if (sector) params.set("sector", sector)
    if (category) params.set("category", category)

    const res = await fetch(
      `${API_URL}/products?${params.toString()}`,
      { next: { revalidate: 60 } }
    )

    if (!res.ok) return []

    const data = await res.json()

    return Array.isArray(data)
      ? data
      : Array.isArray(data?.items)
      ? data.items
      : []
  } catch (e) {
    console.error("Shop fetch failed:", e)
    return []
  }
}

interface ShopPageProps {
  searchParams?: {
    sector?: string
    category?: string
    q?: string
  }
}

function shuffleArray(array: any[]) {
  return [...array].sort(() => Math.random() - 0.5)
}

function normalize(text: string | null | undefined): string {
  return text?.toLowerCase().trim() ?? ""
}

function normalizeColor(color: string): string {
  const c = color.toLowerCase()
  if (c.includes("svart")) return "svart"
  if (c.includes("vit")) return "vit"
  if (c.includes("grå") || c.includes("grey")) return "grå"
  if (c.includes("blå") || c.includes("navy") || c.includes("marin")) return "blå"
  if (c.includes("röd")) return "röd"
  if (c.includes("grön")) return "grön"
  if (c.includes("beige")) return "beige"
  return "övrig"
}

const synonyms: Record<string, string[]> = {
  damtunika: ["tunika"],
  bussarong: ["tunika"],
  fleecejacka: ["jacka", "fleece"],
  förkläde: ["apron"],
  byxa: ["byxor"],
  byxor: ["byxa"],
  jacka: ["jackor"],
  jackor: ["jacka"],
  skjorta: ["skjortor"],
  skjortor: ["skjorta"],
  tröja: ["tröjor"],
  tröjor: ["tröja"],
}

function hasImage(p: any): boolean {
  return (
    p.images?.length > 0 &&
    (p.images[0]?.url || p.images[0]?.local_path)
  )
}

function scoreProduct(p: any, terms: string[]): number {
  const name = normalize(p.name)
  const description = normalize(p.description)
  const category = normalize(p.category?.name)

  let best = 0

  terms.forEach((term, index) => {
    const weight = index === 0 ? 1 : 0.7
    let score = 0

    if (name === term) score = 5
    else if (name.startsWith(term)) score = 4
    else if (name.includes(term)) score = 3
    else if (description.includes(term)) score = 2
    else if (category.includes(term)) score = 1

    best = Math.max(best, score * weight)
  })

  return best
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const sector = searchParams?.sector
  const category = searchParams?.category
  const query = normalize(searchParams?.q)

  const products = await getProducts(sector, category)

  console.log("QUERY:", query)
  console.log("TOTAL PRODUCTS:", products.length)

  const searchTerms = query
    ? [query, ...(synonyms[query] || [])]
    : []

  const pool = products.filter(hasImage)

  const scored = pool.map((p: any): { p: any; score: number } => ({
    p,
    score: query ? scoreProduct(p, searchTerms) : 0,
  }))

  const filtered = query
    ? scored
        .filter((item: { p: any; score: number }) => item.score > 0)
        .sort((a: { p: any; score: number }, b: { p: any; score: number }) => b.score - a.score)
        .map((item: { p: any; score: number }) => item.p)
    : pool

  const MIN_RESULTS = 24

  let fallback: any[] = []

  if (filtered.length < MIN_RESULTS) {
    const remaining = pool.filter((p: any) => !filtered.includes(p))

    fallback = shuffleArray(remaining).slice(
      0,
      MIN_RESULTS - filtered.length
    )
  }

  const finalProducts = query
    ? [...filtered, ...fallback] // keep relevance first
    : shuffleArray(pool)

  const allColors = Array.from(
    new Set(
      finalProducts.flatMap((p: any) =>
        (p.variants ?? [])
          .filter((v: any) => v.color)
          .map((v: any) => normalizeColor(v.color))
      )
    )
  ) as string[]

  const allSizes = Array.from(
    new Set(
      finalProducts.flatMap((p: any) =>
        (p.variants ?? []).map((v: any) => v.size).filter(Boolean)
      )
    )
  ) as string[]

  let title = "Alla produkter"

  if (sector && SECTOR_NAMES[sector]) {
    title = SECTOR_NAMES[sector]
  }

  return (
    <section className="max-w-6xl mx-auto px-4 py-10 sm:py-16">
      <h2 className="text-xl font-semibold mb-6">{title}</h2>

      <ShopFilters
        products={finalProducts}
        allColors={allColors}
        allSizes={allSizes}
        sector={sector}
        category={category}
        query={query || undefined}
      />
    </section>
  )
}
