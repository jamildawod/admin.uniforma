"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import type { ProductListFilters } from "@/lib/types/products";

/**
 * 🛠️ CONTRIBUTION: Hydration-Safe Date Component
 * This prevents the "Text content does not match" error by ensuring 
 * the date is only rendered once the browser is ready.
 */
function FormattedDate({ dateString }: { dateString: string | undefined }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !dateString) {
    return <span className="opacity-50">Pending...</span>;
  }

  const date = new Date(dateString);
  return <>{isNaN(date.getTime()) ? "Invalid Date" : date.toLocaleString()}</>;
}

/**
 * 🛠️ CONTRIBUTION: Robust Sync Status Logic
 */
function getSyncVariant(product: any): "success" | "warning" | "danger" {
  if (product.deletedAt) return "danger";
  if (product.hasOverride) return "warning";
  return "success";
}

function getSyncLabel(product: any): string {
  if (product.deletedAt) return "Deleted";
  if (product.hasOverride) return "Override";
  return "Synced";
}

export function ProductTable({
  products,
  filters
}: {
  products: any[]; 
  filters: ProductListFilters;
}) {
  if (!products || products.length === 0) {
    return <EmptyState description="Adjust filters or trigger a sync run." title="No products found" />;
  }

  return (
    <div className="overflow-hidden rounded-3xl bg-white shadow-panel border border-slate-100">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50/50">
          <tr>
            <th className="px-6 py-4 text-left font-semibold text-slate-600">Product</th>
            <th className="px-6 py-4 text-left font-semibold text-slate-600">Variants</th>
            <th className="px-6 py-4 text-center font-semibold text-slate-600">State</th>
            <th className="px-6 py-4 text-center font-semibold text-slate-600">Sync</th>
            <th className="px-6 py-4 text-right font-semibold text-slate-600">Updated</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {products.map((product) => (
            <tr key={product.id} className="hover:bg-slate-50/80 transition-all duration-200">
              <td className="px-6 py-4">
                <Link className="font-semibold text-ink hover:text-clay transition-colors" href={`/admin/products/${product.id}`}>
                  {product.name}
                </Link>
                <p className="mt-1 text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  ID: {product.id}
                </p>
              </td>
              <td className="px-6 py-4 text-slate-600">
                <p className="font-medium">{(product.variants || []).length} variants</p>
                <p className="text-xs text-slate-400 font-mono">
                  {product.variants?.[0]?.sku ?? "NO_SKU"}
                </p>
              </td>
              <td className="px-6 py-4">
                <div className="flex justify-center">
                  <Badge variant={product.isActive ? "success" : "danger"}>
                    {product.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </td>
              <td className="px-6 py-4">
                <div className="flex justify-center">
                  <Badge variant={getSyncVariant(product)}>{getSyncLabel(product)}</Badge>
                </div>
              </td>
              <td className="px-6 py-4 text-right text-slate-500 font-mono text-[11px]">
                <FormattedDate dateString={product.updatedAt || product.updated_at} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      
      {/* Pagination Footer */}
      <div className="flex items-center justify-between border-t border-slate-100 px-8 py-5 text-sm text-slate-500 bg-slate-50/30">
        <span className="font-medium text-slate-400 uppercase tracking-widest text-[10px]">
          Page {filters.page}
        </span>
        <div className="flex gap-6">
          {filters.page > 1 ? (
            <Link className="text-clay font-semibold hover:underline" href={buildProductPageHref(filters, filters.page - 1)}>
              ← Previous
            </Link>
          ) : (
            <span className="opacity-30 cursor-not-allowed">← Previous</span>
          )}
          <Link className="text-clay font-semibold hover:underline" href={buildProductPageHref(filters, filters.page + 1)}>
            Next →
          </Link>
        </div>
      </div>
    </div>
  );
}

function buildProductPageHref(filters: ProductListFilters, page: number): string {
  const params = new URLSearchParams({ page: String(page) });
  if (filters.search) params.set("search", filters.search);
  if (filters.filter) params.set("filter", filters.filter);
  if (filters.isActive && filters.isActive !== "all") params.set("isActive", filters.isActive);
  if (filters.deleted && filters.deleted !== "all") params.set("deleted", filters.deleted);
  if (filters.hasOverride && filters.hasOverride !== "all") params.set("hasOverride", filters.hasOverride);

  return `/admin/products?${params.toString()}`;
}