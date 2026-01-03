
export interface PricePoint {
  time: string; // Now represents "Day X"
  price: number;
}

export interface MarketState {
  currentPrice: number;
  lastPrice: number;
  dayOpenPrice: number;
  dayHigh: number;
  dayLow: number;
  dayCounter: number;
  history: PricePoint[];
  changeAmount: number; // Daily change (since it's one day per update)
  changePercent: number; // Daily change
  dayChangeAmount: number; // Alias for changeAmount in this context
  dayChangePercent: number; // Alias for changePercent
}

export interface AIInsights {
  sentiment: 'Bullish' | 'Bearish' | 'Neutral';
  summary: string;
  predictions: number[];
  riskLevel: 'Low' | 'Medium' | 'High';
}

export enum Trend {
  UP = 'UP',
  DOWN = 'DOWN',
  STABLE = 'STABLE'
}
