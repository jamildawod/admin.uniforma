import { SyncRunTable } from "@/components/admin/sync-run-table";
import { SyncTriggerCard } from "@/components/admin/sync-trigger-card";
import { ErrorState } from "@/components/ui/error-state";
// 🛠️ THIS WAS MISSING:
import { Panel } from "@/components/ui/panel";
import { fetchSyncRuns } from "@/lib/api/server";
import { getSession } from "@/lib/auth/session";

export default async function AdminSyncPage() {
  const session = await getSession();

  try {
    const runs = await fetchSyncRuns();

    return (
      <div className="space-y-6">
        {/* ENHANCED HEADER PANEL */}
        <Panel className="border-b-4 border-b-emerald-500/10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Operations</span>
                <span className="h-1 w-1 rounded-full bg-slate-300"></span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">Live</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                </div>
                <h2 className="text-2xl font-semibold text-ink tracking-tight">PIM Sync</h2>
              </div>
              <p className="mt-2 text-sm text-slate-600 max-w-xl leading-relaxed">
                Monitor global synchronization history and trigger controlled ingestion runs from the master catalog.
              </p>
            </div>
            
            {/* QUICK STATS */}
            <div className="flex gap-8 border-l border-slate-100 pl-8 hidden lg:flex">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">System Health</p>
                <p className="text-lg font-semibold text-emerald-600">99.2%</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Avg Duration</p>
                <p className="text-lg font-semibold text-ink">4.2m</p>
              </div>
            </div>
          </div>
        </Panel>

        <SyncTriggerCard role={session.user?.role ?? "editor"} />
        
        <div className="rounded-xl border border-dashed border-slate-200 p-1">
           <SyncRunTable runs={runs} />
        </div>
      </div>
    );
  } catch (error) {
    return <ErrorState message={error instanceof Error ? error.message : "Unknown error"} title="Failed to load sync runs" />;
  }
}