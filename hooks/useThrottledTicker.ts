import { useEffect, useRef, useState, useCallback } from 'react';
import { binanceService } from '../services/websocketService';
import { AggregatedPoint, TradeData } from '../types';

// Throttling window in ms
const THROTTLE_MS = 500;
// Max data points to keep in graph history
const MAX_HISTORY = 100;

export const useThrottledTicker = (symbol: string) => {
  const [history, setHistory] = useState<AggregatedPoint[]>([]);
  const [realtimePrice, setRealtimePrice] = useState<number>(0);
  const [stats, setStats] = useState({
    min: Infinity,
    max: -Infinity,
    totalVolume: 0
  });

  // buffer to store incoming trades between render cycles
  const bufferRef = useRef<TradeData[]>([]);
  const historyRef = useRef<AggregatedPoint[]>([]);

  useEffect(() => {
    // Reset state on symbol change
    setHistory([]);
    historyRef.current = [];
    setStats({ min: Infinity, max: -Infinity, totalVolume: 0 });
    bufferRef.current = [];
    setRealtimePrice(0);

    binanceService.connect(symbol);

    const unsubscribe = binanceService.subscribe((data) => {
      bufferRef.current.push(data);
      // Instant update for the "Big Number" display, avoiding full re-render of chart
      // We only trigger re-render if we want ultra-realtime price, 
      // but for performance we might let the interval handle it or use a separate state
      // strictly for the header price which is cheap to render.
      setRealtimePrice(parseFloat(data.p));
    });

    // The throttler
    const intervalId = setInterval(() => {
      if (bufferRef.current.length === 0) return;

      const trades = [...bufferRef.current];
      bufferRef.current = []; // clear buffer

      // Aggregate trades in this window
      // We calculate a Volume Weighted Average Price (VWAP) for the interval
      // or just take the last price. Let's do a simple average for smoothness.
      let sumPrice = 0;
      let sumVol = 0;
      let windowMax = -Infinity;
      let windowMin = Infinity;

      trades.forEach(t => {
        const p = parseFloat(t.p);
        const q = parseFloat(t.q);
        sumPrice += p * q;
        sumVol += q;
        if (p > windowMax) windowMax = p;
        if (p < windowMin) windowMin = p;
      });

      const avgPrice = sumVol > 0 ? sumPrice / sumVol : parseFloat(trades[trades.length - 1].p);
      const timestamp = trades[trades.length - 1].T;

      const newPoint: AggregatedPoint = {
        time: timestamp,
        price: avgPrice,
        volume: sumVol
      };

      // Update ref history
      const newHistory = [...historyRef.current, newPoint].slice(-MAX_HISTORY);
      historyRef.current = newHistory;

      // Update State
      setHistory(newHistory);
      setStats(prev => ({
        min: Math.min(prev.min, windowMin),
        max: Math.max(prev.max, windowMax),
        totalVolume: prev.totalVolume + sumVol
      }));

    }, THROTTLE_MS);

    return () => {
      clearInterval(intervalId);
      unsubscribe();
      binanceService.disconnect();
    };
  }, [symbol]);

  return { history, realtimePrice, stats };
};