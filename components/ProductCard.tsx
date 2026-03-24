"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { API_ORIGIN } from "@/lib/api";

export const COLOR_MAP: Record<string, string> = {
  svart: "#000000",
  vit: "#ffffff",
  grå: "#9ca3af",
  blå: "#2563eb",
  röd: "#dc2626",
  grön: "#16a34a",
  beige: "#d6d3d1",
  marin: "#1e3a8a",
  navy: "#1e3a8a",
  gul: "#facc15",
  rosa: "#f472b6",
}

export function cleanColorName(color: string): string {
  if (!color) return ""
  return color.split(" ").slice(-1)[0].toLowerCase()
}

export type StoreImageLike = StoreImage | string;

export type StoreImage = {
  id: number;
  external_path: string;
  local_path: string | null;
  is_primary: boolean;
  sort_order: number;
  url?: string | null;
};

export type StoreVariant = {
  id: number;
  sku?: string;
  color: string | null;
  size: string | null;
  price: number | string | null;
  currency: string | null;
  stock_quantity?: number;
  is_active?: boolean;
  images: StoreImageLike[];
};

export type StoreProduct = {
  id: string;
  external_id?: string;
  name: string;
  slug: string;
  description: string | null;
  brand: string | null;
  material: string | null;
  fit: string | null;
  care_instructions: string[];
  tags: string[];
  certifications: string[];
  qr_code: string | null;
  attributes: Record<string, string> | null;
  price?: string | number | null;
  primary_image?: string | null;
  category: {
    id: number;
    name: string;
    slug: string;
    parent_id: number | null;
  } | null;
  images: StoreImageLike[];
  variants: StoreVariant[];
  category_slug?: string | null;
  colors?: string[];
  sizes?: string[];
};

/**
 * Convert any image path to an absolute URL suitable for <img src>.
 * Uses API_ORIGIN (not API_URL which includes /api/v1) so that root-relative
 * paths like /uploads/foo.jpg resolve correctly to the API host origin.
 */
export function toAbsoluteUrl(path?: string | null): string | null {
  if (!path) return null;
  // Fix mangled proxy paths like /media/http/... or /media/https/... → https://...
  const cleaned = path.replace(/^\/media\/https?\//, "https://");
  try {
    // If it's already a full URL (http/https), new URL() returns it unchanged.
    // For root-relative paths (/uploads/...) it strips the base path and uses
    // only the origin — which is exactly what we want.
    return new URL(cleaned, API_ORIGIN).toString();
  } catch {
    return null;
  }
}

/**
 * Convert a server-side local_path to a /media/ URL served by the API.
 * e.g. "/opt/uniforma/storage/images/http/host/foo.webp" → "{API_ORIGIN}/media/http/host/foo.webp"
 */
function localPathToMediaUrl(localPath?: string | null): string | null {
  if (!localPath) return null;
  const marker = "/storage/images/";
  const idx = localPath.indexOf(marker);
  if (idx === -1) return null;
  const relative = localPath.slice(idx + marker.length);
  return `${API_ORIGIN}/media/${relative}`;
}

function resolveImageCandidate(image?: StoreImageLike | null): string | null {
  if (!image) return null;
  if (typeof image === "string") {
    return toAbsoluteUrl(image);
  }

  // Prefer locally cached copy served via /media/ — external URLs may be unavailable.
  return (
    localPathToMediaUrl(image.local_path) ??
    toAbsoluteUrl(image.url) ??
    toAbsoluteUrl(image.external_path)
  );
}

/**
 * Pick the best available image URL for a product.
 * Always returns a non-empty string (falls back to /placeholder.jpg).
 */
export function resolveProductImage(
  product: Pick<StoreProduct, "images" | "variants" | "primary_image">,
): string {
  // Level 0: backend-resolved primary_image (already covers direct + variant images)
  if ((product as StoreProduct).primary_image) {
    const url = toAbsoluteUrl((product as StoreProduct).primary_image);
    if (url) return url;
  }

  const safeImages = product.images ?? [];
  const safeVariants = product.variants ?? [];

  const directImage = resolveImageCandidate(safeImages[0]);
  if (directImage) {
    return directImage;
  }

  const sortedImages = [...safeImages]
    .filter((image): image is StoreImage => typeof image !== "string")
    .sort((a, b) => {
      if (a.is_primary && !b.is_primary) return -1;
      if (!a.is_primary && b.is_primary) return 1;
      return (a.sort_order ?? 0) - (b.sort_order ?? 0);
    });

  const variantImages = safeVariants.flatMap((variant) => variant.images ?? []);
  const candidates: StoreImageLike[] = [...sortedImages, ...variantImages];

  for (const img of candidates) {
    const url = resolveImageCandidate(img);
    if (url) return url;
  }

  return "/placeholder.jpg";
}

/** Resolve a single StoreImage to an absolute URL (for galleries). */
export function resolveImageUrl(img: StoreImageLike): string {
  return resolveImageCandidate(img) ?? "/placeholder.jpg";
}

export function ProductCard({ product, isTopMatch }: { product: StoreProduct; isTopMatch?: boolean }) {
  const primarySrc = resolveProductImage(product);
  // Track image error so we can fall back to placeholder without crashing.
  const [imgSrc, setImgSrc] = useState(primarySrc);
  const safeName = product.name || "Uniforma";
  const safeCategoryName = product.category?.name || "Produkt";
  const sku = product.variants?.[0]?.sku;

  return (
    <Link
      href={`/product/${product.slug}`}
      className="relative group bg-white border border-gray-200 rounded-xl p-4 text-center shadow-sm hover:shadow-md transition-all duration-200 flex flex-col"
    >
      {isTopMatch && (
        <div className="absolute top-2 left-2 bg-black text-white text-xs px-2 py-1 rounded z-10">
          Bästa match
        </div>
      )}

      {/* TITLE */}
      <h3 className="text-sm font-medium text-gray-800 mb-1 line-clamp-2 leading-snug">
        {safeName}
      </h3>

      {/* SKU */}
      {sku && (
        <p className="text-xs text-gray-400 mb-2">Art.nr: {sku}</p>
      )}

      {/* DIVIDER */}
      <div className="h-[2px] bg-blue-500 w-full mb-4" />

      {/* CIRCULAR IMAGE */}
      <div className="flex justify-center mb-4">
        <div className="w-32 h-32 rounded-full bg-[#f5efe6] flex items-center justify-center overflow-hidden flex-shrink-0">
          <img
            src={imgSrc}
            alt={safeName}
            className="max-h-[90%] max-w-[90%] object-contain"
            loading="lazy"
            onError={() => setImgSrc("/placeholder.jpg")}
          />
        </div>
      </div>

      {/* VARIANT INFO */}
      <div className="mt-2 mb-3 flex items-center gap-2 justify-center">
        {product.variants?.[0]?.color && (
          <span
            className="w-3 h-3 rounded-full border border-gray-300 flex-shrink-0"
            style={{
              backgroundColor:
                COLOR_MAP[cleanColorName(product.variants[0].color)] || "#ccc",
            }}
            title={cleanColorName(product.variants[0].color)}
          />
        )}
        {product.variants?.[0]?.size && (
          <p className="text-xs text-gray-500">{product.variants[0].size}</p>
        )}
        {(product.variants?.length ?? 0) > 0 && (
          <p className="text-xs text-gray-400">
            {product.variants.length} variant{product.variants.length !== 1 ? "er" : ""}
          </p>
        )}
      </div>

      {/* CTA */}
      <div className="mt-auto">
        <span className="inline-block bg-blue-500 text-white text-xs px-4 py-2 rounded-md group-hover:bg-blue-600 transition">
          Läs mer
        </span>
      </div>
    </Link>
  );
}
