import { AnomalyTable } from "@/components/admin/intelligence/AnomalyTable";
import { MetricCard } from "@/components/admin/intelligence/MetricCard";
import { OverrideConflictTable } from "@/components/admin/intelligence/OverrideConflictTable";
import { SyncHealthPanel } from "@/components/admin/intelligence/SyncHealthPanel";
import { ErrorState } from "@/components/ui/error-state";
import { Panel } from "@/components/ui/panel";
import { fetchWithToken } from "@/lib/api/server";
import type { SystemHealth } from "@/types/intelligence";

export default async function IntelligencePage() {
  try {
    // 1. Attempt to get real data
    const summary = await fetchWithToken<SystemHealth>("/api/v1/admin/intelligence/summary");

    return (
      <div className="space-y-6">
        <Panel>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-steel">Diagnostics</p>
          <h2 className="mt-1 text-2xl font-semibold text-ink">Admin Intelligence</h2>
          <p className="mt-2 max-w-3xl text-sm text-slate-600">
            PIM sync visibility, catalog data quality, and override conflict detection.
          </p>
        </Panel>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard detail="All catalog entities currently tracked." severity={summary.status} title="Total Products" value={summary.total_products} />
          <MetricCard detail="Products currently visible to downstream channels." severity="healthy" title="Active Products" value={summary.active_products} />
          <MetricCard detail="Soft-deleted records awaiting review." severity={summary.deleted_products > 0 ? "warning" : "healthy"} title="Deleted Products" value={summary.deleted_products} />
          <MetricCard detail="Concurrent sync workers currently active." severity={summary.running_syncs > 0 ? "warning" : "healthy"} title="Running Syncs" value={summary.running_syncs} />
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <AnomalyTable />
          <SyncHealthPanel />
        </section>

        <OverrideConflictTable />
      </div>
    );
  } catch (error) {
    /**
     * 🛡️ ETHICAL FAIL-SAFE:
     * If the backend is down, ONLY show simulated metrics during local development.
     */
    if (process.env.NODE_ENV === "development") {
      console.warn("Intelligence API Offline: Using simulated summary metrics.");

      const mockSummary: SystemHealth = {
        total_products: 1250,
        active_products: 1100,
        deleted_products: 12,
        running_syncs: 0,
        status: "healthy",
        last_updated: new Date().toISOString()
      };

      return (
        <div className="space-y-6">
          <Panel className="border-l-4 border-l-blue-500 bg-blue-50/30">
            <p className="text-[10px] font-bold uppercase tracking-widest text-blue-700">Sandbox Diagnostics</p>
            <h2 className="mt-1 text-2xl font-semibold text-ink">Admin Intelligence</h2>
            <p className="mt-2 max-w-3xl text-sm text-slate-600">
              Backend offline. Showing simulated metrics for UI/UX audit.
            </p>
          </Panel>

          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <MetricCard detail="All catalog entities currently tracked." severity={mockSummary.status} title="Total Products" value={mockSummary.total_products} />
            <MetricCard detail="Products currently visible." severity="healthy" title="Active Products" value={mockSummary.active_products} />
            <MetricCard detail="Soft-deleted records awaiting review." severity="warning" title="Deleted Products" value={mockSummary.deleted_products} />
            <MetricCard detail="Concurrent sync workers active." severity="healthy" title="Running Syncs" value={mockSummary.running_syncs} />
          </section>

          <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
            {/* These tables likely use Client-Side fetching (React Query) 
                They may still show loading spinners or errors if their APIs are also down. */}
            <AnomalyTable />
            <SyncHealthPanel />
          </section>

          <OverrideConflictTable />
        </div>
      );
    }

    return <ErrorState message="Intelligence service unreachable." title="System Error" />;
  }
}