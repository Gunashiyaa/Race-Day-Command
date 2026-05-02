import React from 'react';
import { User, X } from 'lucide-react';
import { clsx } from 'clsx';

const VolunteerBadge = ({ name, onClick }) => {
  return (
    <div 
      className={clsx(
        "group relative flex items-center gap-2 px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg shadow-sm hover:border-red-500/50 transition-all transition-duration-300",
        onClick ? "cursor-pointer hover:bg-slate-800" : "cursor-default"
      )}
      onClick={onClick}
    >
      <div className="w-5 h-5 bg-blue-500/20 rounded flex items-center justify-center border border-blue-500/30 group-hover:bg-red-500/10 group-hover:border-red-500/30">
        <User size={12} className="text-blue-400 group-hover:hidden" />
        <X size={12} className="text-red-400 hidden group-hover:block" />
      </div>
      <span className="text-xs font-bold text-slate-200 whitespace-nowrap group-hover:text-red-400 transition-colors">{name}</span>
      
      {/* Tooltip for accessibility and info */}
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-950 border border-slate-800 rounded text-[8px] font-black uppercase tracking-widest text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
        {onClick ? "Click to Reassign / Remove" : "Verified Personnel"}
      </div>
    </div>
  );
};

export default VolunteerBadge;
