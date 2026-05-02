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
const StationCard = memo(({ station, onAssign, onShift }) => {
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
    <div className="dashboard-card animate-fade-in flex flex-col h-full bg-slate-800 border-slate-700 shadow-2xl hover:border-slate-600 transition-all group">
      {/* Header */}
      <div className="p-6 pb-4 border-b border-slate-700 flex justify-between items-start bg-slate-800/50">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            {isFull ? (
              <CheckCircle2 className="text-green-500" size={20} />
            ) : isEmpty ? (
              <AlertCircle className="text-red-500" size={20} />
            ) : (
              <div className="w-5 h-5 rounded-full border-2 border-orange-500 border-t-transparent animate-spin" />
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
              ? "bg-slate-700 text-slate-500 cursor-not-allowed" 
              : "bg-blue-600 text-white hover:bg-blue-500 active:scale-95"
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

        <div className="space-y-4">
          <div className="flex items-center justify-between text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">
            <span className="flex items-center gap-1.5"><Users size={12} /> Assigned Personnel</span>
            <span>Total: {currentAssigned}</span>
          </div>

          {station.subZones ? (
            <div className="grid grid-cols-2 gap-3">
              {station.subZones.map(zone => (
                <div key={zone.name} className="bg-slate-900/50 border border-slate-700/50 p-3 rounded-xl space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-slate-300 uppercase">{zone.name}</span>
                    <span className="text-[10px] font-bold text-blue-400">{zone.assigned.length}/{zone.capacity}</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {zone.assigned.map(v => (
                      <div key={v.id} className="w-2 h-2 rounded-full" style={{ backgroundColor: v.team === 'Ocean' ? '#3b82f6' : v.team === 'Earth' ? '#22c55e' : v.team === 'Sky' ? '#0ea5e9' : '#f97316' }} title={v.name} />
                    ))}
                    {zone.assigned.length === 0 && <div className="h-1 w-full bg-slate-800 rounded-full" />}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {station.assigned.length > 0 ? (
                station.assigned.map(v => (
                  <VolunteerBadge key={v.id} name={v.name} team={v.team} />
                ))
              ) : (
                <div className="w-full py-4 border-2 border-dashed border-slate-700 rounded-xl flex items-center justify-center">
                  <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">Awaiting Staff</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer Action */}
      {station.shiftsTo && station.assigned.length > 0 && station.id === 'parking' && (
        <div className="p-4 pt-0">
          <button 
            onClick={() => onShift(station.id, station.shiftsTo)}
            className="w-full btn-action bg-orange-600/10 hover:bg-orange-600 text-orange-500 hover:text-white border border-orange-500/20 uppercase font-black tracking-tighter"
          >
            <ArrowRightLeft size={16} />
            {station.shiftLabel || "SHIFT TEAM"}
          </button>
        </div>
      )}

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
    assigned: PropTypes.array,
    subZones: PropTypes.array,
    shiftsTo: PropTypes.string,
    shiftLabel: PropTypes.string,
  }).isRequired,
  onAssign: PropTypes.func.isRequired,
  onShift: PropTypes.func.isRequired,
};

StationCard.displayName = 'StationCard';

export default StationCard;
