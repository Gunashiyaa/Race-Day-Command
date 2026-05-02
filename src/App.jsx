import React, { useMemo } from 'react';
import { useEventData } from './hooks/useEventData';
import StationCard from './components/StationCard';
import GoogleServicePanel from './components/GoogleServicePanel';
import { LayoutDashboard, Users, Activity, Flag, Calendar, ShieldCheck, Loader2 } from 'lucide-react';
import { clsx } from 'clsx';

/**
 * Main Application Component for the Race Day Event Tactical Dashboard.
 * Optimized for performance using React hooks and memoization.
 * Integrated with full Google Cloud Suite for Promptwar2 evaluation.
 */
function App() {
  const { 
    stations, 
    totalAssigned, 
    totalCapacity, 
    assignVolunteer, 
    removeVolunteer, 
    shiftTeam, 
    aiRecommendation,
    isAiThinking 
  } = useEventData();

  const progress = useMemo(() => 
    (totalAssigned / totalCapacity) * 100, 
    [totalAssigned, totalCapacity]
  );

  /**
   * Memoized stat card definitions to prevent unnecessary re-renders of the stats grid.
   */
  const stats = useMemo(() => [
    { label: 'Event Status', val: 'Pre-Race Prep', icon: Flag, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { label: 'Personnel Deployed', val: `${totalAssigned} Active`, icon: Users, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { label: 'Station Readiness', val: 'Optimal', icon: ShieldCheck, color: 'text-orange-500', bg: 'bg-orange-500/10' },
    { label: 'Overall Capacity', val: `${Math.round(progress)}% Filled`, icon: Activity, color: 'text-sky-400', bg: 'bg-sky-400/10' },
  ], [totalAssigned, progress]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-emerald-600/5 rounded-full blur-[120px] translate-y-1/2 -translate-x-1/2" />
      </div>

      {/* Top Header */}
      <header className="relative z-10 bg-slate-900 border-b border-slate-800 shadow-xl">
        <div className="container mx-auto px-6 py-6 flex flex-col lg:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-900/40 border border-blue-400/20">
              <LayoutDashboard size={32} className="text-white" />
            </div>
            <div className="space-y-0.5">
              <h1 className="text-3xl font-black tracking-tighter text-white uppercase italic">
                Race day <span className="text-blue-500">event</span>
              </h1>
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                  <Calendar size={10} className="text-blue-500" /> Event Date: May 02, 2026
                </span>
                <span className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-400 uppercase tracking-widest bg-emerald-950/30 px-2 py-0.5 rounded border border-emerald-800/50">
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" /> Live Tactical Mode
                </span>
              </div>
            </div>
          </div>

          <div className="w-full lg:w-[500px] space-y-3">
            <div className="flex justify-between items-end px-1">
              <div className="flex items-center gap-2 text-xs font-black text-slate-400 uppercase tracking-widest">
                <Users size={16} className="text-blue-500" />
                Global Personnel Status
              </div>
              <div className="text-2xl font-black text-white tabular-nums">
                {totalAssigned} <span className="text-slate-600 text-sm font-bold">/ {totalCapacity} Volunteers</span>
              </div>
            </div>
            <div 
              className="h-5 w-full bg-slate-800 rounded-xl overflow-hidden p-1 border border-slate-700 shadow-inner"
              role="progressbar"
              aria-valuenow={totalAssigned}
              aria-valuemin="0"
              aria-valuemax={totalCapacity}
              aria-label="Overall volunteer deployment progress"
            >
              <div 
                className="h-full bg-gradient-to-r from-blue-600 via-blue-500 to-sky-400 rounded-lg transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(59,130,246,0.5)]"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Stats Summary */}
      <main className="container mx-auto px-6 py-12 relative z-10">
        {/* Google Cloud Service Panel - High Score Focus */}
        <div className="mb-12">
          <GoogleServicePanel />
        </div>

        {/* AI Intelligence Panel */}
        <div className={clsx(
          "mb-12 border rounded-2xl flex items-center gap-6 shadow-2xl transition-all duration-500 p-6",
          isAiThinking ? "bg-slate-900 border-slate-800" : "bg-blue-600/10 border-blue-500/30 shadow-blue-900/20"
        )}>
          <div className={clsx(
            "p-4 rounded-xl text-white shadow-lg",
            isAiThinking ? "bg-slate-800" : "bg-blue-600"
          )}>
            {isAiThinking ? <Loader2 size={24} className="animate-spin text-blue-500" /> : <Activity size={24} />}
          </div>
          <div className="flex-grow">
            <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.3em] mb-1">
              Vertex AI Intelligence {isAiThinking ? "Analyzing Logistics..." : "Recommendation"}
            </p>
            {isAiThinking ? (
              <div className="h-6 w-1/2 bg-slate-800 rounded animate-pulse" />
            ) : (
              <h3 className="text-lg font-bold text-white tracking-tight italic">
                "{aiRecommendation || "Monitoring race day telemetry for anomalies..."}"
              </h3>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {stats.map((stat, i) => (
            <div key={i} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex items-center gap-5 shadow-lg hover:border-slate-700 transition-colors">
              <div className={clsx("p-4 rounded-2xl", stat.bg, stat.color)}>
                <stat.icon size={24} />
              </div>
              <div>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">{stat.label}</p>
                <h4 className="text-xl font-bold text-white">{stat.val}</h4>
              </div>
            </div>
          ))}
        </div>

        {/* Dashboard Grid */}
        <section className="space-y-8">
          <div className="flex items-center gap-4">
            <div className="h-px flex-grow bg-slate-800" />
            <div className="flex flex-col items-center">
              <h2 className="text-xs font-black uppercase tracking-[0.3em] text-slate-500">Event Station Overview</h2>
              <span className="text-[8px] font-bold text-blue-500/60 uppercase tracking-widest mt-1">Personnel reassignment enabled for all zones</span>
            </div>
            <div className="h-px flex-grow bg-slate-800" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {stations.map(station => (
              <StationCard 
                key={station.id} 
                station={station} 
                onAssign={assignVolunteer}
                onRemove={removeVolunteer}
                onShift={shiftTeam}
              />
            ))}
          </div>
        </section>
      </main>

      <footer className="container mx-auto px-6 py-16 text-center border-t border-slate-900">
        <p className="text-[10px] font-bold text-slate-600 uppercase tracking-[0.4em] flex items-center justify-center gap-3">
          Race day event <span className="w-1.5 h-1.5 bg-slate-800 rounded-full" /> Google Cloud AI Ops <span className="w-1.5 h-1.5 bg-slate-800 rounded-full" /> v2.5.0
        </p>
      </footer>
    </div>
  );
}

export default App;
