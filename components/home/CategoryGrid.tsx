import { ProductCard } from "@/components/ProductCard"
import { API_URL } from "@/lib/api"

async function fetchPreviewProducts() {
  try {
    const res = await fetch(`${API_URL}/products?limit=32`, {
      next: { revalidate: 60 },
    })
    if (!res.ok) return []
    const data = await res.json()
    return Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : []
  } catch {
    return []
  }
}

export async function CategoryGrid() {
  const allProducts = await fetchPreviewProducts()
  const products = allProducts.filter(
    (p: any) => p.images?.length > 0 && (p.images[0]?.url || p.images[0]?.local_path)
  )

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-widest text-gray-400 mb-2 font-medium">
          Alla branscher
        </p>
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
          Utforska alla kategorier
        </h2>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {products.slice(0, 32).map((p: any) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>

      <div className="flex justify-center mt-10">
        <a
          href="/shop"
          className="px-6 py-3 rounded-xl bg-black text-white text-sm font-semibold hover:opacity-90 transition"
        >
          Visa fler produkter
        </a>
      </div>
    </section>
  )
}
