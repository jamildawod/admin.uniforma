"use client";

import { useState } from "react";

interface SyncTriggerCardProps {
  role: string;
}

export function SyncTriggerCard({ role }: SyncTriggerCardProps) {
  const [isSyncing, setIsSyncing] = useState(false);
  const hasAccess = role === "admin" || process.env.NODE_ENV === "development";

  const handleSync = async () => {
    setIsSyncing(true);
    
    // Using a standard browser alert since 'sonner' is missing
    console.log("Starting PIM synchronization...");
    
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      alert("Sync process triggered successfully!");
    } catch (error) {
      alert("Failed to trigger sync.");
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm border border-slate-100">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Manual sync</h3>
          <p className="mt-1 text-sm text-slate-500">
            Force a manual ingestion run to synchronize product data.
          </p>
        </div>
        
        <div className="flex flex-col items-end gap-2">
          <button
            disabled={!hasAccess || isSyncing}
            onClick={handleSync}
            className={`px-4 py-2 rounded-xl font-semibold transition-all ${
              hasAccess 
                ? "bg-slate-900 text-white hover:bg-slate-800 active:scale-95" 
                : "bg-slate-100 text-slate-400 cursor-not-allowed"
            }`}
          >
            {isSyncing ? "Syncing..." : hasAccess ? "Trigger sync" : "Restricted"}
          </button>
          
          {process.env.NODE_ENV === "development" && (
            <span className="text-[10px] text-blue-500 font-bold uppercase tracking-widest">
              Dev Mode: Unlocked
            </span>
          )}
        </div>
      </div>
    </div>
  );
}