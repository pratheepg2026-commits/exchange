
import React, { useState } from 'react';

interface TradePanelProps {
  onBuy: (amount: number) => void;
  onSell: (amount: number) => void;
  autoSim: boolean;
  toggleAutoSim: () => void;
}

const TradePanel: React.FC<TradePanelProps> = ({ onBuy, onSell, autoSim, toggleAutoSim }) => {
  const [tradeAmount, setTradeAmount] = useState<string>("2.00");

  const handleManualTrade = (type: 'BUY' | 'SELL') => {
    const val = parseFloat(tradeAmount);
    if (isNaN(val) || val <= 0) return;
    if (type === 'BUY') onBuy(val);
    else onSell(val);
  };

  return (
    <div className="bg-slate-900/50 backdrop-blur-md border border-slate-700/50 rounded-2xl p-6 shadow-2xl">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-slate-200">Execution Panel</h3>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-medium">Auto-Sim</span>
          <button 
            onClick={toggleAutoSim}
            className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 focus:outline-none ${autoSim ? 'bg-emerald-500' : 'bg-slate-700'}`}
          >
            <div className={`w-4 h-4 bg-white rounded-full transition-transform duration-200 ${autoSim ? 'translate-x-6' : 'translate-x-0'}`} />
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">Transaction Amount (₹)</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-mono">₹</span>
            <input 
              type="number"
              value={tradeAmount}
              onChange={(e) => setTradeAmount(e.target.value)}
              className="w-full bg-slate-950/50 border border-slate-700 rounded-xl py-3 pl-8 pr-4 text-slate-100 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
              placeholder="0.00"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button 
            onClick={() => handleManualTrade('BUY')}
            className="group relative overflow-hidden bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-xl transition-all active:scale-95 shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.5)]"
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              <i className="fa-solid fa-arrow-up text-sm"></i> BUY
            </span>
          </button>
          
          <button 
            onClick={() => handleManualTrade('SELL')}
            className="group relative overflow-hidden bg-rose-600 hover:bg-rose-500 text-white font-bold py-4 rounded-xl transition-all active:scale-95 shadow-[0_0_15px_rgba(244,63,94,0.3)] hover:shadow-[0_0_25px_rgba(244,63,94,0.5)]"
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              <i className="fa-solid fa-arrow-down text-sm"></i> SELL
            </span>
          </button>
        </div>
      </div>
      
      <p className="mt-4 text-[10px] text-slate-500 text-center leading-relaxed">
        Manual trades inject immediate volatility into the asset pricing engine. Use responsibly.
      </p>
    </div>
  );
};

export default TradePanel;
