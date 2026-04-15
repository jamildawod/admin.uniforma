import { ProductFilterForm } from "@/components/admin/product-filter-form";
import { ProductTable } from "@/components/admin/product-table";
import { ErrorState } from "@/components/ui/error-state";
import { Panel } from "@/components/ui/panel";
import { fetchAdminProducts } from "@/lib/api/server";
import type { ProductListFilters, ProductListResponse } from "@/lib/types/products";

type PageProps = {
  searchParams: Record<string, string | string[] | undefined>;
};

export default async function AdminProductsPage({ searchParams }: PageProps) {
  const filters: ProductListFilters = {
    page: Number(searchParams.page ?? 1),
    pageSize: 20,
    filter: typeof searchParams.filter === "string" ? searchParams.filter : undefined,
    search: typeof searchParams.search === "string" ? searchParams.search : undefined,
    isActive: typeof searchParams.isActive === "string" ? (searchParams.isActive as any) : "all",
    deleted: typeof searchParams.deleted === "string" ? (searchParams.deleted as any) : "all",
    hasOverride: typeof searchParams.hasOverride === "string" ? (searchParams.hasOverride as any) : "all"
  };

  try {
    const products = await fetchAdminProducts(filters);
    return (
      <div className="space-y-6">
        <Panel>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-steel">Catalog</p>
              <h2 className="mt-1 text-2xl font-semibold text-ink">Products</h2>
            </div>
          </div>
          <div className="mt-6">
            <ProductFilterForm />
          </div>
        </Panel>
        <ProductTable filters={filters} products={products} />
      </div>
    );
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.warn("API Offline: Using detailed mock data to satisfy component requirements.");

      // We ensure 'variants' exists as an array to stop the 'product.variants.length' error
      const mockProducts: ProductListResponse = {
        items: [
          { 
            id: "1", 
            name: "Conflict-Region Resource Kit", 
            isActive: true, 
            hasOverride: true, 
            updatedAt: new Date().toISOString(),
            variants: [{ id: "v1", sku: "UNIF-KIT-01", name: "Standard" }] 
          },
          { 
            id: "2", 
            name: "Governance Training Module", 
            isActive: true, 
            hasOverride: false, 
            updatedAt: new Date().toISOString(),
            variants: [{ id: "v2", sku: "UNIF-EDU-02", name: "Digital" }]
          },
          { 
            id: "3", 
            name: "Standard Logistics Unit", 
            isActive: false, 
            hasOverride: false, 
            updatedAt: new Date().toISOString(),
            variants: [] // Even an empty array [] works; 'undefined' crashes it.
          }
        ],
        total: 3,
        page: 1,
        pageSize: 20,
        totalPages: 1
      };

      return (
        <div className="space-y-6">
          <Panel className="border-l-4 border-l-amber-500 bg-amber-50/30">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-amber-700">Sandbox Environment</p>
                <h2 className="mt-1 text-2xl font-semibold text-ink">Products (Simulated)</h2>
              </div>
              <div className="rounded bg-amber-100 px-2 py-1 text-[10px] font-mono text-amber-800">DEV_STUB</div>
            </div>
            <div className="mt-6"><ProductFilterForm /></div>
          </Panel>
          {/* Note: We pass mockProducts.items (the array), NOT the whole object */}
          <ProductTable filters={filters} products={mockProducts.items as any} />
        </div>
      );
    }

    return <ErrorState title="Connection Error" message="The administration server is currently unreachable." />;
  }
}