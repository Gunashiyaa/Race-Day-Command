import React from 'react';
import PropTypes from 'prop-types';
import { clsx } from 'clsx';

/**
 * Capacity Meter component to visualize personnel density.
 * Uses tactical color coding (Red/Orange/Green) for quick situational awareness.
 */
const CapacityMeter = ({ current, total, label }) => {
  const percentage = Math.min((current / total) * 100, 100);
  
  const getBarColor = () => {
    if (percentage === 0) return 'bg-red-500';
    if (percentage < 100) return 'bg-orange-500';
    return 'bg-green-500';
  };

  const getTextColor = () => {
    if (percentage === 0) return 'text-red-400';
    if (percentage < 100) return 'text-orange-400';
    return 'text-green-400';
  };

  return (
    <div className="w-full space-y-2">
      <div className="flex justify-between items-end">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{label || 'Capacity'}</span>
        <span className={clsx("text-lg font-black tracking-tighter", getTextColor())}>
          {current} <span className="text-slate-600 text-sm">/ {total}</span>
        </span>
      </div>
      
      <div 
        className="h-4 w-full bg-slate-900 rounded-full overflow-hidden p-1 border border-slate-700/50"
        role="progressbar"
        aria-valuenow={current}
        aria-valuemin="0"
        aria-valuemax={total}
        aria-label={`${label || 'Capacity'} progress`}
      >
        <div 
          className={clsx(
            "h-full transition-all duration-1000 ease-out rounded-full shadow-inner",
            getBarColor()
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

CapacityMeter.propTypes = {
  current: PropTypes.number.isRequired,
  total: PropTypes.number.isRequired,
  label: PropTypes.string,
};

export default CapacityMeter;
