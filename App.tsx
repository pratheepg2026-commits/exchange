
import React, { useState, useEffect, useCallback, useRef } from 'react';
import Header from './components/Header';
import MarketChart from './components/MarketChart';
import TradePanel from './components/TradePanel';
import AIInsightsComponent from './components/AIInsights';
import { PricePoint, MarketState, AIInsights } from './types';
import { getMarketAnalysis } from './services/geminiService';

const INITIAL_PRICE = 15.00;
const MAX_HISTORY = 30;

const App: React.FC = () => {
  const [market, setMarket] = useState<MarketState>({
    currentPrice: INITIAL_PRICE,
    lastPrice: INITIAL_PRICE,
    dayOpenPrice: INITIAL_PRICE,
    dayHigh: INITIAL_PRICE,
    dayLow: INITIAL_PRICE,
    dayCounter: 1,
    history: [{ time: 'Day 1', price: INITIAL_PRICE }],
    changeAmount: 0,
    changePercent: 0,
    dayChangeAmount: 0,
    dayChangePercent: 0
  });

  const [autoSim, setAutoSim] = useState(false);
  const [aiInsights, setAiInsights] = useState<AIInsights | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  
  const simIntervalRef = useRef<number | null>(null);
  const lastAiRequestRef = useRef<number>(0);

  const updateMarket = useCallback((newPrice: number) => {
    setMarket(prev => {
      const nextDay = prev.dayCounter + 1;
      const open = prev.currentPrice; // Previous close is new day's open
      const diff = newPrice - open;
      const percent = (diff / open) * 100;

      // Simulate a high/low that occurred within this "day"
      // Usually between the open and the final close
      const midVolatility = Math.abs(diff) * 0.2;
      const dHigh = Math.max(open, newPrice) + (Math.random() * midVolatility);
      const dLow = Math.max(0.01, Math.min(open, newPrice) - (Math.random() * midVolatility));

      const newHistory = [...prev.history, { 
        time: `Day ${nextDay}`, 
        price: newPrice 
      }].slice(-MAX_HISTORY);

      return {
        currentPrice: newPrice,
        lastPrice: prev.currentPrice,
        dayOpenPrice: open,
        dayHigh: dHigh,
        dayLow: dLow,
        dayCounter: nextDay,
        history: newHistory,
        changeAmount: diff,
        changePercent: percent,
        dayChangeAmount: diff,
        dayChangePercent: percent
      };
    });
  }, []);

  const handleBuy = (amount: number) => updateMarket(market.currentPrice + amount);
  const handleSell = (amount: number) => updateMarket(Math.max(0.01, market.currentPrice - amount));

  useEffect(() => {
    if (autoSim) {
      simIntervalRef.current = window.setInterval(() => {
        const volatility = market.currentPrice * 0.015; // Increased daily volatility
        const drift = 0.001; // Slight daily drift
        const change = (Math.random() - 0.48 + drift) * volatility;
        const newPrice = Math.max(0.01, market.currentPrice + change);
        updateMarket(newPrice);
      }, 2000);
    } else {
      if (simIntervalRef.current) clearInterval(simIntervalRef.current);
    }
    return () => {
      if (simIntervalRef.current) clearInterval(simIntervalRef.current);
    };
  }, [autoSim, market.currentPrice, updateMarket]);

  useEffect(() => {
    const now = Date.now();
    if (market.history.length >= 5 && now - lastAiRequestRef.current > 15000) {
      const fetchAnalysis = async () => {
        setIsAiLoading(true);
        try {
          const result = await getMarketAnalysis(market.history);
          setAiInsights(result);
        } catch (err) {
          console.error("AI Analysis failed", err);
        } finally {
          setIsAiLoading(false);
        }
      };
      fetchAnalysis();
      lastAiRequestRef.current = now;
    }
  }, [market.history]);

  const isUpDay = market.dayChangeAmount >= 0;

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden relative">
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-500/10 blur-[120px] rounded-full"></div>
      </div>

      <Header currentDay={market.dayCounter} />

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <section className="lg:col-span-8 space-y-6">
          <div className="bg-slate-900/50 backdrop-blur-md border border-slate-700/50 rounded-2xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div className="space-y-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-slate-400 text-sm font-medium uppercase tracking-widest">JBIS/INR</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold uppercase tracking-tighter">Day {market.dayCounter} Active</span>
                </div>
                <h2 className="text-5xl md:text-7xl font-bold font-mono tracking-tighter text-slate-100 flex items-baseline gap-2">
                  <span className="text-3xl text-slate-500">₹</span>
                  {market.currentPrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </h2>
                
                <div className={`flex items-center gap-2 text-sm font-bold ${isUpDay ? 'text-emerald-400' : 'text-rose-400'}`}>
                   <span className="text-slate-500 uppercase text-[10px] tracking-wider font-bold">Today:</span>
                   <span>{isUpDay ? '+' : ''}{market.dayChangeAmount.toFixed(2)}</span>
                   <span className="px-1.5 py-0.5 rounded bg-white/5 border border-current opacity-90 text-[10px]">
                     {isUpDay ? '+' : ''}{market.dayChangePercent.toFixed(2)}%
                   </span>
                </div>
              </div>
              
              <div className="flex flex-col items-end gap-1">
                 <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">History Sequence</span>
                 <div className="flex items-center gap-2 px-4 py-2 bg-slate-800/50 rounded-lg border border-slate-700">
                    <span className="text-slate-400 text-xs font-mono italic">prev: ₹{market.dayOpenPrice.toFixed(2)}</span>
                    <i className="fa-solid fa-arrow-right-long text-slate-600 text-[10px]"></i>
                    <span className="text-slate-100 text-xs font-mono font-bold">curr: ₹{market.currentPrice.toFixed(2)}</span>
                 </div>
              </div>
            </div>

            <div className="h-[400px]">
              <MarketChart data={market.history} />
            </div>

            {/* Price Range Slider */}
            <div className="mt-8 pt-6 border-t border-slate-800/50">
               <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">
                 <span>Day Low: ₹{market.dayLow.toFixed(2)}</span>
                 <span>Day High: ₹{market.dayHigh.toFixed(2)}</span>
               </div>
               <div className="relative h-1.5 bg-slate-800 rounded-full overflow-hidden">
                 <div 
                   className={`absolute h-full transition-all duration-500 ${isUpDay ? 'bg-emerald-500 shadow-[0_0_10px_#10b981]' : 'bg-rose-500 shadow-[0_0_10px_#f43f5e]'}`}
                   style={{ 
                     left: `${((Math.min(market.dayOpenPrice, market.currentPrice) - market.dayLow) / (market.dayHigh - market.dayLow || 1)) * 100}%`, 
                     width: `${(Math.abs(market.currentPrice - market.dayOpenPrice) / (market.dayHigh - market.dayLow || 1)) * 100}%` 
                   }}
                 ></div>
                 <div 
                   className="absolute w-3 h-3 bg-white border-2 border-slate-900 rounded-full top-1/2 -translate-y-1/2 shadow-lg z-10"
                   style={{ left: `calc(${((market.currentPrice - market.dayLow) / (market.dayHigh - market.dayLow || 1)) * 100}% - 6px)` }}
                 ></div>
               </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard label="Day Open" value={`₹${market.dayOpenPrice.toFixed(2)}`} icon="fa-door-open" color="text-blue-400" />
            <StatCard label="Day High" value={`₹${market.dayHigh.toFixed(2)}`} icon="fa-arrow-trend-up" color="text-emerald-400" />
            <StatCard label="Day Low" value={`₹${market.dayLow.toFixed(2)}`} icon="fa-arrow-trend-down" color="text-rose-400" />
            <StatCard label="Total Vol" value="₹1.5Cr" icon="fa-chart-pie" color="text-purple-400" />
          </div>
        </section>

        <aside className="lg:col-span-4 space-y-6">
          <TradePanel 
            onBuy={handleBuy} 
            onSell={handleSell} 
            autoSim={autoSim} 
            toggleAutoSim={() => setAutoSim(!autoSim)} 
          />
          
          <AIInsightsComponent 
            insights={aiInsights} 
            loading={isAiLoading} 
          />

          <div className="bg-slate-900/50 backdrop-blur-md border border-slate-700/50 rounded-2xl p-6 shadow-2xl">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Historical Events</h4>
            <div className="space-y-4">
              <NotificationItem 
                icon="fa-calendar-check" 
                title={`Day ${market.dayCounter} Concluded`} 
                desc={`The current transaction has advanced the global market clock.`} 
                active={true}
              />
              <NotificationItem 
                icon="fa-clock" 
                title="Continuous Trading" 
                desc="Every interaction represents a full trading day cycle." 
                active={true}
              />
            </div>
          </div>
        </aside>
      </main>

      <footer className="p-8 text-center text-slate-600 text-xs border-t border-slate-900 mt-12">
        &copy; {new Date().getFullYear()} JBIS Stock Exchange. All rights reserved. Each interaction simulates one trading day.
      </footer>
    </div>
  );
};

const StatCard = ({ label, value, icon, color }: { label: string, value: string, icon: string, color: string }) => (
  <div className="bg-slate-900/40 backdrop-blur-sm border border-slate-800 rounded-xl p-4 transition-all hover:border-slate-700 group">
    <div className="flex items-center gap-2 mb-2">
      <i className={`fa-solid ${icon} ${color} text-xs group-hover:scale-110 transition-transform`}></i>
      <span className="text-slate-500 text-[10px] font-bold uppercase tracking-tighter">{label}</span>
    </div>
    <div className="text-slate-100 font-mono font-bold">{value}</div>
  </div>
);

const NotificationItem = ({ icon, title, desc, active }: { icon: string, title: string, desc: string, active: boolean }) => (
  <div className={`flex gap-3 transition-all duration-300 ${active ? 'opacity-100 translate-x-0' : 'opacity-30 -translate-x-1'}`}>
    <div className="mt-1 text-blue-500">
      <i className={`fa-solid ${icon} text-sm`}></i>
    </div>
    <div>
      <h5 className="text-slate-200 text-sm font-semibold leading-none mb-1">{title}</h5>
      <p className="text-slate-500 text-[10px] leading-tight">{desc}</p>
    </div>
  </div>
);

export default App;
