import { TradeData } from '../types';

type Subscriber = (data: TradeData) => void;

class BinanceWebSocketService {
  private ws: WebSocket | null = null;
  private subscribers: Subscriber[] = [];
  private currentSymbol: string | null = null;
  private reconnectTimeout: number | null = null;

  connect(symbol: string) {
    if (this.currentSymbol === symbol && this.ws?.readyState === WebSocket.OPEN) {
      return;
    }

    this.disconnect();
    this.currentSymbol = symbol;

    // Binance public stream
    const url = `wss://stream.binance.com:9443/ws/${symbol}@trade`;
    
    this.ws = new WebSocket(url);

    this.ws.onopen = () => {
      console.log(`Connected to ${symbol} stream`);
    };

    this.ws.onmessage = (event) => {
      try {
        const data: TradeData = JSON.parse(event.data);
        this.notifySubscribers(data);
      } catch (err) {
        console.error('Failed to parse WS message', err);
      }
    };

    this.ws.onclose = () => {
      console.log('WS Disconnected');
      // Simple reconnect logic
      if (this.currentSymbol === symbol) {
         this.reconnectTimeout = window.setTimeout(() => this.connect(symbol), 2000);
      }
    };

    this.ws.onerror = (err) => {
      console.error('WS Error', err);
      this.ws?.close();
    };
  }

  disconnect() {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  subscribe(callback: Subscriber) {
    this.subscribers.push(callback);
    return () => {
      this.subscribers = this.subscribers.filter(sub => sub !== callback);
    };
  }

  private notifySubscribers(data: TradeData) {
    this.subscribers.forEach(sub => sub(data));
  }
}

export const binanceService = new BinanceWebSocketService();