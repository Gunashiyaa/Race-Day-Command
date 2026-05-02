import React, { useState } from 'react';
import { X, UserCheck, Shield } from 'lucide-react';
import { clsx } from 'clsx';

const AssignmentModal = ({ isOpen, onClose, stationName, subZones, onAssign }) => {
  const [name, setName] = useState('');
  const [selectedSubZone, setSelectedSubZone] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name) return;
    
    onAssign({ name }, selectedSubZone || null);
    setName('');
    setSelectedSubZone('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-slate-950/90 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={onClose}
      />
      
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600/20 rounded-xl flex items-center justify-center border border-blue-500/30">
              <UserCheck size={20} className="text-blue-400" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white uppercase tracking-tight">Assign Volunteer</h3>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{stationName}</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-full text-slate-500 transition-colors"
            aria-label="Close Modal"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6" aria-labelledby="modal-title">
          <div className="space-y-2">
            <label id="name-label" htmlFor="volunteer-name" className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Full Name</label>
            <input 
              id="volunteer-name"
              autoFocus
              type="text"
              aria-labelledby="name-label"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter volunteer name..."
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-5 py-4 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition-all placeholder:text-slate-700"
              required
            />
          </div>

          {subZones && (
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Select Zone</label>
              <div className="grid grid-cols-2 gap-3">
                {subZones.map(zone => (
                  <button
                    key={zone.name}
                    type="button"
                    onClick={() => setSelectedSubZone(zone.name)}
                    className={clsx(
                      "p-3 rounded-2xl border text-xs font-bold transition-all",
                      selectedSubZone === zone.name 
                        ? "bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-900/20"
                        : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700"
                    )}
                  >
                    {zone.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="pt-4 flex flex-col gap-3">
            <button 
              type="submit"
              className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-black uppercase tracking-widest text-xs transition-all shadow-xl shadow-blue-900/20 active:scale-95 flex items-center justify-center gap-3"
            >
              <Shield size={16} />
              Authorize Assignment
            </button>
            <p className="text-center text-[10px] font-bold text-slate-600 uppercase tracking-widest">
              Action will be logged to Google Cloud Run
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AssignmentModal;
