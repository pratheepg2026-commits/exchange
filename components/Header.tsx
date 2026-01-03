
import React, { useState, useEffect } from 'react';

interface HeaderProps {
  currentDay: number;
}

const Header: React.FC<HeaderProps> = ({ currentDay }) => {
  const [time, setTime] = useState(new Date().toLocaleTimeString());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date().toLocaleTimeString()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-lg border-b border-slate-800 px-4 py-4 sm:px-8">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 flex items-center justify-center bg-gradient-to-tr from-blue-600 to-emerald-500 rounded-xl shadow-[0_0_20px_rgba(37,99,235,0.3)]">
            <i className="fa-solid fa-gem text-white text-xl"></i>
            <div className="absolute inset-0 rounded-xl animate-pulse bg-white/10"></div>
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tighter text-slate-100 uppercase italic leading-none mb-1">
              JBIS <span className="text-blue-500">Exchange</span>
            </h1>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Market Day Sequence Active</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden md:flex flex-col items-end border-r border-slate-800 pr-6">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">System Clock</p>
            <p className="text-sm text-slate-400 font-mono">{time}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">Timeline</p>
              <p className="text-sm text-blue-400 font-mono font-bold uppercase">Day {currentDay}</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-blue-500 shadow-inner">
              <i className="fa-solid fa-calendar-days text-sm"></i>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
