import React from 'react';
import PropTypes from 'prop-types';
import { AlertTriangle, ShieldCheck, Flame, Bell, Trash2 } from 'lucide-react';
import { clsx } from 'clsx';

/**
 * Live Alert and Incident Panel.
 * Visualizes medical, resource, and volunteer shortages in real time.
 */
const AlertsPanel = ({ alerts, onClear }) => {
  const criticalCount = alerts.filter(a => a.type === 'MEDICAL_EMERGENCY' || a.message.includes('CRITICAL')).length;
  const warningCount = alerts.length - criticalCount;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl backdrop-blur-md relative overflow-hidden h-full flex flex-col">
      {/* Background Glow */}
      {alerts.length > 0 && (
        <div className={clsx(
          "absolute -top-24 -right-24 w-48 h-48 rounded-full blur-[80px] pointer-events-none transition-all duration-1000",
          criticalCount > 0 ? "bg-red-500/20" : "bg-amber-500/10"
        )} />
      )}

      {/* Header */}
      <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className={clsx(
            "w-8 h-8 rounded-lg flex items-center justify-center shadow-lg transition-colors",
            criticalCount > 0 
              ? "bg-red-600 shadow-red-900/40 animate-pulse" 
              : alerts.length > 0 
                ? "bg-amber-600 shadow-amber-900/40" 
                : "bg-slate-800"
          )}>
            <Bell size={18} className="text-white" />
          </div>
          <div>
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-white italic">Live Incidents & Alerts</h3>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">Real-time Telemetry Monitor</p>
          </div>
        </div>

        {/* Counter Badges */}
        <div className="flex gap-2">
          {criticalCount > 0 && (
            <span className="text-[9px] font-black text-red-400 bg-red-950/40 border border-red-800 px-2 py-0.5 rounded-full animate-pulse flex items-center gap-1">
              <Flame size={10} /> {criticalCount} Critical
            </span>
          )}
          {warningCount > 0 && (
            <span className="text-[9px] font-black text-amber-400 bg-amber-950/40 border border-amber-800 px-2 py-0.5 rounded-full flex items-center gap-1">
              <AlertTriangle size={10} /> {warningCount} Warn
            </span>
          )}
          {alerts.length === 0 && (
            <span className="text-[9px] font-black text-emerald-400 bg-emerald-950/20 border border-emerald-800/50 px-2 py-0.5 rounded-full flex items-center gap-1">
              <ShieldCheck size={10} /> Secured
            </span>
          )}
        </div>
      </div>

      {/* List Container */}
      <div className="space-y-3 overflow-y-auto max-h-[350px] pr-1 flex-grow scrollbar-thin">
        {alerts.length > 0 ? (
          alerts.map((alert) => {
            const isCritical = alert.type === 'MEDICAL_EMERGENCY' || alert.message.includes('CRITICAL');
            return (
              <div 
                key={alert.id}
                className={clsx(
                  "border p-4 rounded-xl flex justify-between items-start gap-4 transition-all duration-300 shadow-md",
                  isCritical 
                    ? "bg-red-950/10 border-red-500/30 hover:border-red-500/50 shadow-red-950/20" 
                    : "bg-amber-950/5 border-amber-500/20 hover:border-amber-500/40 shadow-amber-950/10"
                )}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={clsx(
                      "w-2 h-2 rounded-full",
                      isCritical ? "bg-red-500 animate-ping" : "bg-amber-500"
                    )} />
                    <span className={clsx(
                      "text-[9px] font-black uppercase tracking-widest",
                      isCritical ? "text-red-400" : "text-amber-400"
                    )}>
                      {alert.type.replace('_', ' ')}
                    </span>
                    <span className="text-[8px] text-slate-500 font-bold">
                      {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-white tracking-tight leading-relaxed">
                    {alert.message}
                  </p>
                </div>

                <button
                  onClick={() => onClear(alert.id)}
                  className={clsx(
                    "p-1.5 rounded-lg border transition-all active:scale-90",
                    isCritical
                      ? "bg-red-900/10 hover:bg-red-600 border-red-500/20 text-red-400 hover:text-white"
                      : "bg-amber-900/10 hover:bg-amber-600 border-amber-500/20 text-amber-400 hover:text-white"
                  )}
                  title="Acknowledge & Resolve Alert"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            );
          })
        ) : (
          <div className="h-full py-12 flex flex-col items-center justify-center text-center gap-3">
            <div className="w-12 h-12 rounded-full bg-emerald-950/30 border border-emerald-800 flex items-center justify-center text-emerald-500 shadow-lg shadow-emerald-950/20">
              <ShieldCheck size={24} />
            </div>
            <div className="space-y-0.5">
              <p className="text-xs font-black uppercase tracking-widest text-slate-400">All Stations Secure</p>
              <p className="text-[9px] font-medium text-slate-600 uppercase tracking-widest">No active alerts reported at this time</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

AlertsPanel.propTypes = {
  alerts: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    stationId: PropTypes.string.isRequired,
    stationName: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    message: PropTypes.string.isRequired,
    timestamp: PropTypes.string.isRequired,
  })).isRequired,
  onClear: PropTypes.func.isRequired,
};

export default AlertsPanel;
