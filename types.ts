export interface TradeData {
  e: string; // Event type
  E: number; // Event time
  s: string; // Symbol
  p: string; // Price
  q: string; // Quantity
  T: number; // Trade time
  m: boolean; // Is the buyer the market maker?
}

export interface AggregatedPoint {
  time: number;
  price: number;
  volume: number;
  vwap?: number;
}

export interface TickerStats {
  currentPrice: number;
  priceChange: number;
  priceChangePercent: number;
  high: number;
  low: number;
  volume: number;
}

export enum CryptoSymbol {
  BTCUSDT = 'btcusdt',
  ETHUSDT = 'ethusdt',
  SOLUSDT = 'solusdt',
  BNBUSDT = 'bnbusdt',
  DOGEUSDT = 'dogeusdt'
}

export interface AnalysisResult {
  trend: 'bullish' | 'bearish' | 'neutral';
  confidence: number;
  summary: string;
  keyLevels: string[];
}