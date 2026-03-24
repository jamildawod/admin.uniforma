"use client"

import Link from "next/link"
import Image from "next/image"
import { safeArray } from "@/components/SafeArray"
import { imageUrl, API_ORIGIN } from "@/lib/api"
import type { Product } from "@/lib/types"

const PLACEHOLDER_COUNT = 8

const placeholders = Array.from({ length: PLACEHOLDER_COUNT }, (_, i) => ({
  id: `ph-${i}`,
  name: `Produkt ${i + 1}`,
  slug: "",
  images: [],
  category: null,
}))

interface Props {
  title?: string
  products?: Product[]
}

export function CategorySection({ title, products }: Props) {
  const items = safeArray(products).length > 0 ? safeArray(products).slice(0, 8) : placeholders

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
      {title && (
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
          <a href="/shop" className="text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">
            Visa alla →
          </a>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-8">
        {items.map((item: any) => {
          const primaryImage = item.images?.find((img: any) => img.is_primary) ?? item.images?.[0]
          const src = (() => {
            if (!primaryImage) return "/placeholder.jpg"
            if (primaryImage.local_path) {
              const marker = "/storage/images/"
              const idx = primaryImage.local_path.indexOf(marker)
              if (idx !== -1) return `${API_ORIGIN}/media/${primaryImage.local_path.slice(idx + marker.length)}`
            }
            return primaryImage.url ? imageUrl(primaryImage.url) : "/placeholder.jpg"
          })()
          const isPlaceholder = item.id?.toString().startsWith("ph-")

          const card = (
            <div className="group rounded-2xl border border-gray-100 bg-white overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer">
              <div className="aspect-[4/3] bg-gray-50 overflow-hidden relative">
                <Image
                  src={src}
                  alt={item.name}
                  fill
                  className="object-contain p-4 group-hover:scale-105 transition-transform duration-300"
                  unoptimized
                />
                {isPlaceholder && (
                  <div className="absolute inset-0 bg-gray-100 animate-pulse" />
                )}
              </div>
              <div className="p-5">
                <p className="text-base font-semibold text-gray-900 line-clamp-2 leading-snug">{item.name}</p>
                <p className="mt-1 text-sm text-gray-500">Läs mer →</p>
              </div>
            </div>
          )

          return isPlaceholder ? (
            <div key={item.id}>{card}</div>
          ) : (
            <Link key={item.id} href={`/product/${item.slug}`}>
              {card}
            </Link>
          )
        })}
      </div>
    </section>
  )
}
