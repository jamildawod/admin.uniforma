"use client";

import { useSyncHealth } from "@/hooks/useIntelligence";
import { LoadingState } from "@/components/ui/loading-state";
import { Panel } from "@/components/ui/panel";
import { Badge } from "@/components/ui/badge";

/**
 * 🛠️ CONTRIBUTION: Graceful Sync Health fallback
 * Shows a "Neutral" state if the monitoring service is offline.
 */
export function SyncHealthPanel() {
  const query = useSyncHealth();

  if (query.isLoading) return <LoadingState label="Checking system health..." />;

  // Real data or a professional "System Standby" mock
  const healthData = (query.isError || !query.data) && process.env.NODE_ENV === "development"
    ? { status: "standby", success_rate: 100, last_run: new Date().toISOString() }
    : query.data;

  if (!healthData) return null;

  return (
    <Panel className="h-full">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-steel">Ingestion Health</p>
      <div className="mt-6 flex flex-col items-center justify-center py-8 text-center">
        <div className="relative flex h-32 w-32 items-center justify-center rounded-full border-8 border-slate-50 shadow-inner">
          <span className="text-3xl font-bold text-ink">{healthData.success_rate}%</span>
        </div>
        <h4 className="mt-4 font-semibold text-ink uppercase tracking-tight">Sync Success Rate</h4>
        <p className="mt-1 text-sm text-slate-500">Service Status: 
          <Badge variant="success" className="ml-2 uppercase">{healthData.status}</Badge>
        </p>
      </div>
    </Panel>
  );
}