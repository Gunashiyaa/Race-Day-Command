import React, { useState, memo } from 'react';
import PropTypes from 'prop-types';
import { UserPlus, ArrowRightLeft, MapPin, Users, CheckCircle2, AlertCircle } from 'lucide-react';
import CapacityMeter from './CapacityMeter';
import VolunteerBadge from './VolunteerBadge';
import AssignmentModal from './AssignmentModal';
import { clsx } from 'clsx';

/**
 * Tactical Station Card component.
 * Visualizes personnel status and readiness for a specific race-day location.
 * Memoized to prevent redundant re-renders for efficiency.
 */
const StationCard = memo(({ 
  station, 
  onAssign, 
  onRemove, 
  onShift,
  onUpdateResource,
  onTriggerEmergency,
  onSubmitRequest
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  /**
   * Calculate current personnel count across zones or direct assignments.
   */
  const currentAssigned = station.subZones 
    ? station.subZones.reduce((acc, zone) => acc + zone.assigned.length, 0)
    : station.assigned.length;

  const isFull = currentAssigned >= station.capacity;
  const isEmpty = currentAssigned === 0;

  return (
    <div className="dashboard-card animate-fade-in flex flex-col h-full bg-slate-800 border-slate-700 shadow-2xl hover:border-slate-600 transition-all group overflow-hidden">
      {/* Header */}
      <div className="p-6 pb-4 border-b border-slate-700 flex justify-between items-start bg-slate-800/50">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            {isFull ? (
              <CheckCircle2 className="text-green-500" size={20} />
            ) : isEmpty ? (
              <AlertCircle className="text-red-500" size={20} />
            ) : (
              <div className="w-5 h-5 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
            )}
            <h3 className="text-xl font-extrabold text-white tracking-tight">{station.name}</h3>
          </div>
          <div className="flex items-center gap-2 text-slate-400 text-[10px] font-bold uppercase tracking-widest">
            <MapPin size={12} />
            Location: Station-{station.id.toUpperCase()}
          </div>
        </div>
        
        <button 
          onClick={() => setIsModalOpen(true)}
          className={clsx(
            "p-2.5 rounded-xl transition-all shadow-lg",
            isFull 
              ? "bg-slate-700 text-slate-500 cursor-not-allowed opacity-50" 
              : "bg-blue-600 text-white hover:bg-blue-500 active:scale-95 ring-2 ring-blue-400/20"
          )}
          disabled={isFull}
          title="Add Volunteer"
        >
          <UserPlus size={20} />
        </button>
      </div>

      {/* Main Content */}
      <div className="p-6 space-y-6 flex-grow">
        <CapacityMeter current={currentAssigned} total={station.capacity} label="Personnel Status" />

        {/* Resource Tracker Section */}
        {station.resources && (
          <div className="space-y-3 border-t border-b border-slate-700/50 py-4">
            <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] flex justify-between">
              <span>Station Inventory</span>
              <span className="text-[8px] text-amber-500 font-bold uppercase tracking-widest">Simulate +/-</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(station.resources).map(([key, val]) => {
                // Filter out medals at non-finish / non-breakfast zones
                if (key === 'medals' && val === 0 && station.id !== 'breakfast' && station.id !== 'finish_line') return null;

                const isLow = val <= 20;
                return (
                  <div 
                    key={key} 
                    className={clsx(
                      "bg-slate-900 border p-2.5 rounded-xl flex flex-col justify-between transition-all",
                      isLow ? "border-red-500/40 bg-red-950/5 shadow-[0_0_8px_rgba(239,68,68,0.1)]" : "border-slate-800"
                    )}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className={clsx("text-[10px] font-bold uppercase tracking-wide", isLow ? "text-red-400 animate-pulse" : "text-slate-400")}>
                        {key} {isLow && "⚠️"}
                      </span>
                      <span className={clsx("text-xs font-black tabular-nums", isLow ? "text-red-400" : "text-slate-200")}>
                        {val}%
                      </span>
                    </div>
                    {/* Progress indicator */}
                    <div className="h-1.5 w-full bg-slate-800 rounded overflow-hidden mb-2">
                      <div 
                        className={clsx(
                          "h-full rounded transition-all duration-500",
                          isLow ? "bg-red-500 animate-pulse shadow-[0_0_6px_rgba(239,68,68,0.4)]" : "bg-blue-500"
                        )}
                        style={{ width: `${val}%` }}
                      />
                    </div>
                    {/* Controls */}
                    <div className="flex gap-1 justify-end">
                      <button 
                        onClick={() => onUpdateResource(station.id, key, -10)}
                        className="w-6 h-5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-extrabold rounded flex items-center justify-center text-slate-400 active:scale-90"
                      >
                        -
                      </button>
                      <button 
                        onClick={() => onUpdateResource(station.id, key, 10)}
                        className="w-6 h-5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-extrabold rounded flex items-center justify-center text-slate-400 active:scale-90"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="space-y-4">
          <div className="flex items-center justify-between text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">
            <span className="flex items-center gap-1.5"><Users size={12} /> Assigned Personnel</span>
            <span className="text-blue-400">Tactical Strength: {Math.round((currentAssigned / station.capacity) * 100)}%</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {station.assigned.length > 0 ? (
              station.assigned.map(v => (
                <VolunteerBadge 
                  key={v.id} 
                  name={v.name} 
                  team={v.team} 
                  onClick={() => onRemove(station.id, v.id)}
                />
              ))
            ) : (
              <div className="w-full py-8 border-2 border-dashed border-slate-700/50 rounded-2xl flex flex-col items-center justify-center gap-3 bg-slate-900/20">
                <Users size={24} className="text-slate-700" />
                <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest text-center">
                  Deployment Required<br/>
                  <span className="text-[8px] font-normal opacity-60 italic">AI detected high risk area</span>
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Actions Section */}
      <div className="p-6 pt-0 space-y-3">
        {/* Support & Incident Row */}
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => onTriggerEmergency(station.id)}
            className="bg-red-950/20 hover:bg-red-600 text-red-500 hover:text-white border border-red-500/20 hover:border-red-500 text-[10px] font-black uppercase tracking-wider py-2.5 rounded-xl transition-all shadow-md active:scale-95 text-center flex items-center justify-center gap-1"
            title="Trigger Medical Alert"
          >
            🚨 Emer.
          </button>
          <button
            onClick={() => onSubmitRequest(station.id, 'volunteer', 'Request volunteer reinforcement')}
            className="bg-slate-900 hover:bg-blue-600 border border-slate-800 text-[10px] font-black uppercase tracking-wider py-2.5 rounded-xl transition-all shadow-md active:scale-95 text-center text-slate-400 hover:text-white"
            title="Request Volunteers"
          >
            🙋 +Staff
          </button>
          <button
            onClick={() => onSubmitRequest(station.id, 'supply', 'Request water/glucose replenishment')}
            className="bg-slate-900 hover:bg-orange-600 border border-slate-800 text-[10px] font-black uppercase tracking-wider py-2.5 rounded-xl transition-all shadow-md active:scale-95 text-center text-slate-400 hover:text-white"
            title="Request Supply"
          >
            📦 +Supp.
          </button>
        </div>

        {station.shiftsTo && (
          <button 
            onClick={() => onShift(station.id, station.shiftsTo)}
            disabled={isEmpty}
            className={clsx(
              "w-full btn-action flex items-center justify-center gap-2 py-3 rounded-xl border font-black tracking-tight text-xs uppercase transition-all duration-300",
              isEmpty 
                ? "bg-slate-900 text-slate-700 border-slate-800 cursor-not-allowed"
                : "bg-orange-600/5 hover:bg-orange-600 text-orange-500 hover:text-white border-orange-500/20 hover:border-orange-500 shadow-lg shadow-orange-950/20 active:scale-[0.98]"
            )}
          >
            <ArrowRightLeft size={16} className={!isEmpty ? "animate-pulse" : ""} />
            {station.shiftLabel || `Move to ${station.shiftsTo}`}
          </button>
        )}
      </div>

      <AssignmentModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        stationName={station.name}
        subZones={station.subZones}
        onAssign={(v, zone) => onAssign(station.id, v, zone)}
      />
    </div>
  );
});

StationCard.propTypes = {
  station: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    capacity: PropTypes.number.isRequired,
    assigned: PropTypes.array.isRequired,
    subZones: PropTypes.array,
    resources: PropTypes.object,
    shiftsTo: PropTypes.string,
    shiftLabel: PropTypes.string,
  }).isRequired,
  onAssign: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired,
  onShift: PropTypes.func.isRequired,
  onUpdateResource: PropTypes.func.isRequired,
  onTriggerEmergency: PropTypes.func.isRequired,
  onSubmitRequest: PropTypes.func.isRequired,
};

StationCard.displayName = 'StationCard';

export default StationCard;
