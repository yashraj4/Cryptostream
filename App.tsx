import React, { useState, useMemo } from 'react';
import { useThrottledTicker } from './hooks/useThrottledTicker';
import { TickerChart } from './components/TickerChart';
import { GeminiAnalyst } from './components/GeminiAnalyst';
import { CryptoSymbol } from './types';
import { 
  Activity, 
  TrendingUp, 
  TrendingDown, 
  Wifi, 
  Zap, 
  BarChart3, 
  Server, 
  Database,
  Cpu,
  BrainCircuit
} from 'lucide-react';

const SYMBOLS = [
  { id: CryptoSymbol.BTCUSDT, label: 'Bitcoin', sub: 'BTC/USDT' },
  { id: CryptoSymbol.ETHUSDT, label: 'Ethereum', sub: 'ETH/USDT' },
  { id: CryptoSymbol.SOLUSDT, label: 'Solana', sub: 'SOL/USDT' },
  { id: CryptoSymbol.BNBUSDT, label: 'BNB', sub: 'BNB/USDT' },
  { id: CryptoSymbol.DOGEUSDT, label: 'Dogecoin', sub: 'DOGE/USDT' },
];

export default function App() {
  const [selectedSymbol, setSelectedSymbol] = useState<string>(CryptoSymbol.BTCUSDT);
  const { history, realtimePrice, stats } = useThrottledTicker(selectedSymbol);

  // Calculate dynamic colors based on price action
  const isUp = history.length > 1 && history[history.length - 1].price >= history[0].price;
  const chartColor = isUp ? '#10b981' : '#f43f5e';

  return (
    <div className="flex h-screen bg-gray-950 text-white">
      {/* Sidebar */}
      <aside className="w-20 md:w-64 border-r border-gray-800 bg-gray-900/50 flex flex-col hidden md:flex">
        <div className="p-6 flex items-center gap-3 border-b border-gray-800">
          <Activity className="w-6 h-6 text-indigo-500" />
          <span className="font-bold text-lg tracking-tight hidden md:block">CryptoStream</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-2 hidden md:block">
            Watchlist
          </div>
          {SYMBOLS.map((s) => (
            <button
              key={s.id}
              onClick={() => setSelectedSymbol(s.id)}
              className={`w-full text-left flex items-center gap-3 px-3 py-3 rounded-lg transition-all ${
                selectedSymbol === s.id 
                  ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' 
                  : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200'
              }`}
            >
              <div className={`w-2 h-2 rounded-full ${selectedSymbol === s.id ? 'bg-indigo-500' : 'bg-gray-700'}`} />
              <div className="hidden md:block">
                <div className="font-medium text-sm">{s.label}</div>
                <div className="text-xs opacity-60">{s.sub}</div>
              </div>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-800">
          <div className="bg-gray-800/50 rounded-lg p-3 text-xs text-gray-400 space-y-2">
             <div className="flex items-center gap-2">
                <Wifi className="w-3 h-3 text-emerald-500" />
                <span>Socket: Connected</span>
             </div>
             <div className="flex items-center gap-2">
                <Zap className="w-3 h-3 text-yellow-500" />
                <span>Throttle: 500ms</span>
             </div>
             <div className="flex items-center gap-2">
                <Database className="w-3 h-3 text-blue-500" />
                <span>Buffer: {history.length} pts</span>
             </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Header */}
        <header className="h-16 border-b border-gray-800 bg-gray-900/30 flex items-center justify-between px-6 backdrop-blur-md sticky top-0 z-10">
           <div className="flex items-center gap-4">
             <div className="md:hidden p-2 bg-gray-800 rounded">
               <Activity className="w-5 h-5 text-indigo-500" />
             </div>
             <div>
               <h1 className="text-lg font-bold text-white flex items-center gap-2">
                 {SYMBOLS.find(s => s.id === selectedSymbol)?.label}
                 <span className="text-sm font-normal text-gray-500 bg-gray-800 px-2 py-0.5 rounded">
                   {selectedSymbol.toUpperCase()}
                 </span>
               </h1>
             </div>
           </div>

           <div className="flex items-center gap-4">
              <div className="text-right">
                <div className={`text-2xl font-mono font-bold tracking-tight ${
                    isUp ? 'text-emerald-400' : 'text-rose-400'
                }`}>
                  ${realtimePrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                {history.length > 0 && (
                   <div className={`text-xs font-medium flex items-center justify-end gap-1 ${
                       isUp ? 'text-emerald-500' : 'text-rose-500'
                   }`}>
                     {isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                     {((realtimePrice - history[0].price) / history[0].price * 100).toFixed(2)}% (Session)
                   </div>
                )}
              </div>
           </div>
        </header>

        {/* Scrollable Dashboard Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-6xl mx-auto space-y-6">
            
            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gray-900/50 p-4 rounded-xl border border-gray-800">
                <div className="flex items-center gap-2 text-gray-400 mb-2 text-xs uppercase tracking-wider">
                  <BarChart3 className="w-4 h-4" />
                  Session Volume
                </div>
                <div className="text-xl font-mono text-white">
                  {stats.totalVolume.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </div>
              </div>

              <div className="bg-gray-900/50 p-4 rounded-xl border border-gray-800">
                <div className="flex items-center gap-2 text-gray-400 mb-2 text-xs uppercase tracking-wider">
                  <TrendingUp className="w-4 h-4" />
                  Session High
                </div>
                <div className="text-xl font-mono text-white">
                  ${stats.max === -Infinity ? '0.00' : stats.max.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>
              </div>

               <div className="bg-gray-900/50 p-4 rounded-xl border border-gray-800">
                <div className="flex items-center gap-2 text-gray-400 mb-2 text-xs uppercase tracking-wider">
                  <TrendingDown className="w-4 h-4" />
                  Session Low
                </div>
                <div className="text-xl font-mono text-white">
                  ${stats.min === Infinity ? '0.00' : stats.min.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>
              </div>

              <div className="bg-gray-900/50 p-4 rounded-xl border border-gray-800">
                <div className="flex items-center gap-2 text-gray-400 mb-2 text-xs uppercase tracking-wider">
                   <Server className="w-4 h-4" />
                   Status
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                  </span>
                  <span className="text-sm text-emerald-400 font-medium">Live Stream</span>
                </div>
              </div>
            </div>

            {/* Main Chart */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-2xl relative">
              <div className="flex items-center justify-between mb-2">
                 <h2 className="text-lg font-semibold text-gray-200">Price Action</h2>
                 <div className="flex gap-2">
                    <span className="px-2 py-1 bg-gray-800 rounded text-xs text-gray-400 font-mono">1s Aggregation</span>
                 </div>
              </div>
              
              {history.length > 2 ? (
                <TickerChart data={history} color={chartColor} />
              ) : (
                <div className="h-[400px] flex flex-col items-center justify-center text-gray-500 gap-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
                  <p className="text-sm font-medium">Buffering real-time market data...</p>
                </div>
              )}
            </div>

            {/* AI Analysis Section */}
            <GeminiAnalyst data={history} symbol={selectedSymbol} />
            
            {/* System Info Footer */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
               <div className="p-4 rounded-lg border border-gray-800/50 bg-gray-900/30">
                  <h4 className="text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                    <Cpu className="w-4 h-4" />
                    Architecture Note
                  </h4>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    This dashboard simulates a high-frequency trading frontend. 
                    It establishes a WebSocket connection to Binance, throttles incoming 
                    ticks (50-100/sec) into 500ms aggregated windows to maintain 60FPS UI performance 
                    using React Refs and batched state updates.
                  </p>
               </div>
               <div className="p-4 rounded-lg border border-gray-800/50 bg-gray-900/30">
                   <h4 className="text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                    <BrainCircuit className="w-4 h-4" />
                    Gemini Integration
                  </h4>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    The "Market Insight" module aggregates the last 30 data points from the active session 
                    and sends them to the Gemini 3 Flash model. It requests a JSON-structured technical analysis 
                    identifying support/resistance levels and trend sentiment.
                  </p>
               </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}