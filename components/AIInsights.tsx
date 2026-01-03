
import React from 'react';
import { AIInsights as AIInsightsType } from '../types';

interface AIInsightsProps {
  insights: AIInsightsType | null;
  loading: boolean;
}

const AIInsights: React.FC<AIInsightsProps> = ({ insights, loading }) => {
  if (loading) {
    return (
      <div className="bg-slate-900/50 backdrop-blur-md border border-slate-700/50 rounded-2xl p-6 shadow-2xl animate-pulse">
        <div className="h-4 bg-slate-700 rounded w-1/3 mb-4"></div>
        <div className="space-y-3">
          <div className="h-3 bg-slate-800 rounded w-full"></div>
          <div className="h-3 bg-slate-800 rounded w-5/6"></div>
          <div className="h-3 bg-slate-800 rounded w-4/6"></div>
        </div>
        <div className="mt-6 flex gap-2">
          <div className="h-8 bg-slate-800 rounded-lg w-16"></div>
          <div className="h-8 bg-slate-800 rounded-lg w-16"></div>
        </div>
      </div>
    );
  }

  if (!insights) return null;

  const sentimentColors = {
    Bullish: 'text-emerald-400 bg-emerald-400/10',
    Bearish: 'text-rose-400 bg-rose-400/10',
    Neutral: 'text-blue-400 bg-blue-400/10',
  };

  const riskColors = {
    Low: 'text-emerald-400',
    Medium: 'text-amber-400',
    High: 'text-rose-400',
  };

  return (
    <div className="bg-slate-900/50 backdrop-blur-md border border-slate-700/50 rounded-2xl p-6 shadow-2xl relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        <i className="fa-solid fa-brain text-4xl text-blue-400"></i>
      </div>
      
      <div className="flex items-center gap-2 mb-4">
        <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
        <h3 className="text-lg font-semibold text-slate-200">AI Market Insights</h3>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest border border-slate-700 ${sentimentColors[insights.sentiment]}`}>
            {insights.sentiment}
          </span>
          <span className="text-xs text-slate-400">
            Risk: <span className={`font-bold ${riskColors[insights.riskLevel]}`}>{insights.riskLevel}</span>
          </span>
        </div>

        <p className="text-slate-300 text-sm leading-relaxed italic">
          "{insights.summary}"
        </p>

        <div>
          <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Predicted Trajectory</h4>
          <div className="flex gap-2">
            {insights.predictions.map((price, i) => (
              <div key={i} className="flex-1 bg-slate-950/50 border border-slate-800 rounded-lg p-2 text-center">
                <span className="block text-[8px] text-slate-500 mb-1">T+{i+1}</span>
                <span className="font-mono text-[10px] text-slate-200">₹{price.toFixed(1)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-slate-800">
        <p className="text-[9px] text-slate-500 uppercase tracking-tighter">Powered by Gemini 3.0 Analysis Engine</p>
      </div>
    </div>
  );
};

export default AIInsights;
