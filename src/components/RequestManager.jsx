import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Send, Check, Navigation, Truck, Users, Activity, Sparkles } from 'lucide-react';
import { clsx } from 'clsx';

/**
 * Support Request Management and Distance-Aware Dispatch Assistant.
 */
const RequestManager = ({ requests, stations, onSubmit, onFulfill, onResolve }) => {
  const [stationId, setStationId] = useState(stations[0]?.id || '');
  const [type, setType] = useState('volunteer');
  const [description, setDescription] = useState('');

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!description.trim()) return;
    onSubmit(stationId, type, description);
    setDescription('');
  };

  const pendingRequests = requests.filter(r => r.status === 'pending');
  const resolvedRequests = requests.filter(r => r.status === 'resolved');

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl backdrop-blur-md h-full flex flex-col">
      <div className="mb-6 pb-4 border-b border-slate-800 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-900/40">
            <Navigation size={18} className="text-white" />
          </div>
          <div>
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-white italic">Request Center & Dispatch</h3>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">Distance-Aware Resource Allocator</p>
          </div>
        </div>
        
        <span className="text-[9px] font-black text-blue-400 bg-blue-950/40 border border-blue-800 px-2.5 py-1 rounded-full flex items-center gap-1 animate-pulse">
          <Sparkles size={10} /> Auto-Router Active
        </span>
      </div>

      {/* Grid Layout: Submit form and list side-by-side or stacked */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 flex-grow">
        {/* Form Column */}
        <div className="bg-slate-950/50 border border-slate-850 p-5 rounded-xl space-y-4 xl:col-span-1">
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-900 pb-2">File Support Request</h4>
          
          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Target Station</label>
              <select
                value={stationId}
                onChange={(e) => setStationId(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 font-medium"
              >
                {stations.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Request Type</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: 'volunteer', label: '🙋 Staff', icon: Users },
                  { value: 'supply', label: '📦 Supply', icon: Truck },
                  { value: 'medical', label: '🚨 Med', icon: Activity }
                ].map(item => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setType(item.value)}
                    className={clsx(
                      "py-2 rounded-xl text-[10px] font-bold uppercase border transition-all active:scale-95 flex items-center justify-center gap-1",
                      type === item.value 
                        ? "bg-blue-600/20 border-blue-500 text-blue-400" 
                        : "bg-slate-900 border-slate-800 text-slate-500"
                    )}
                  >
                    <item.icon size={12} />
                    {item.label.split(' ')[1]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Details / Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Needs 200 water bottles urgently, or volunteer reinforcement..."
                className="w-full h-20 bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 resize-none font-medium leading-relaxed"
              />
            </div>

            <button
              type="submit"
              disabled={!description.trim()}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 text-white disabled:text-slate-600 border border-blue-400/20 py-3 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 active:scale-98 shadow-lg shadow-blue-950/20"
            >
              <Send size={14} /> Submit Request
            </button>
          </form>
        </div>

        {/* Requests List Column */}
        <div className="xl:col-span-2 space-y-4 flex flex-col">
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-900 pb-2">Active Dispatch Requests</h4>

          <div className="space-y-3 overflow-y-auto max-h-[300px] pr-1 flex-grow scrollbar-thin">
            {pendingRequests.length > 0 ? (
              pendingRequests.map(req => (
                <div 
                  key={req.id}
                  className="bg-slate-950/60 border border-slate-800 p-4 rounded-xl flex flex-col gap-3.5 hover:border-slate-750 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={clsx(
                          "text-[9px] font-black uppercase px-2 py-0.5 rounded border tracking-widest",
                          req.type === 'medical' ? "bg-red-950/30 border-red-800 text-red-400" :
                          req.type === 'supply' ? "bg-orange-950/30 border-orange-850 text-orange-400" :
                          "bg-blue-950/30 border-blue-800 text-blue-400"
                        )}>
                          {req.type}
                        </span>
                        <span className="text-[11px] font-bold text-white tracking-tight">{req.stationName}</span>
                      </div>
                      <p className="text-xs text-slate-400 font-medium leading-relaxed">{req.description}</p>
                    </div>
                    <span className="text-[8px] text-slate-600 font-bold uppercase">
                      {new Date(req.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  {/* Dispatch assistant */}
                  {req.recommendation ? (
                    <div className="bg-blue-600/5 border border-blue-500/20 rounded-xl p-3.5 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400 animate-pulse">
                          <Navigation size={14} className="rotate-45" />
                        </div>
                        <div>
                          <p className="text-[8px] font-black text-blue-400 uppercase tracking-widest">Nearest Support Recommendation</p>
                          <p className="text-xs font-semibold text-white tracking-tight">
                            {req.recommendation.name} &middot; <span className="text-slate-400 font-bold font-mono">{req.recommendation.distance}m</span>
                          </p>
                          <p className="text-[9px] text-slate-500 font-medium">Est. response time: <span className="font-bold text-blue-400">{req.recommendation.estTime} mins</span></p>
                        </div>
                      </div>

                      <div className="flex gap-2 w-full md:w-auto">
                        <button
                          onClick={() => onFulfill(req.id)}
                          className="flex-grow md:flex-grow-0 bg-blue-600 hover:bg-blue-500 text-white font-black text-[10px] uppercase py-2 px-3.5 rounded-lg border border-blue-400/20 transition-all active:scale-95 shadow-md flex items-center justify-center gap-1.5"
                        >
                          <Truck size={12} /> Auto Dispatch
                        </button>
                        <button
                          onClick={() => onResolve(req.id)}
                          className="bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white font-black text-[10px] uppercase py-2 px-3 rounded-lg border border-slate-800 transition-all active:scale-95 flex items-center justify-center gap-1"
                        >
                          <Check size={12} /> Manual Ok
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-slate-900 border border-slate-850 rounded-xl p-3 flex justify-between items-center">
                      <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest italic">No suitable dispatch source found</span>
                      <button
                        onClick={() => onResolve(req.id)}
                        className="bg-slate-800 hover:bg-slate-705 text-white font-black text-[10px] uppercase py-1.5 px-3 rounded-lg border border-slate-700 transition-all active:scale-95"
                      >
                        Resolve
                      </button>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="py-12 border-2 border-dashed border-slate-850 rounded-2xl flex flex-col items-center justify-center gap-3 bg-slate-950/20">
                <Check className="text-slate-800" size={24} />
                <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest text-center">
                  No Pending Requests<br/>
                  <span className="text-[8px] font-normal opacity-60 italic">All stations fully operational</span>
                </span>
              </div>
            )}

            {/* Resolved history link or indicator */}
            {resolvedRequests.length > 0 && (
              <div className="text-center pt-2">
                <span className="text-[8px] font-bold text-slate-650 uppercase tracking-[0.2em]">
                  &middot; {resolvedRequests.length} requests resolved &middot;
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

RequestManager.propTypes = {
  requests: PropTypes.array.isRequired,
  stations: PropTypes.array.isRequired,
  onSubmit: PropTypes.func.isRequired,
  onFulfill: PropTypes.func.isRequired,
  onResolve: PropTypes.func.isRequired,
};

export default RequestManager;
