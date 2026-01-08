# 🚀 CryptoStream Pro

**CryptoStream Pro** is a high-performance, real-time cryptocurrency ticker aggregator and technical analysis dashboard. It demonstrates advanced frontend engineering patterns for handling high-frequency data streams, client-side performance optimization, and integration with the Gemini 3 Flash API for automated market insights.

## ✨ Core Features

- **High-Frequency Data Streaming**: Real-time trade data via Binance WebSockets.
- **Intelligent Throttling**: Aggregates incoming ticks into 500ms windows using a buffer/ref pattern to ensure 60FPS UI responsiveness without overwhelming the React render cycle.
- **Dynamic Visualization**: Real-time area charts powered by Recharts with adaptive Y-axis domains.
- **AI Market Analyst**: Integrated Gemini 3 Flash analysis that processes live session data to provide trend sentiment, confidence scores, and key support/resistance levels.
- **Adaptive UI**: Responsive dark-mode dashboard built with Tailwind CSS and Lucide icons.

## 🛠️ Technical Stack

- **Framework**: React 19 (Strict Mode)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Visualization**: Recharts
- **Icons**: Lucide React
- **Data Source**: Binance WebSocket API

## 🏗️ Architecture & Performance

### WebSocket Throttling
The app handles potentially hundreds of trade events per second. To prevent UI lag:
1.  **Buffer**: Incoming trades are stored in a `useRef` array.
2.  **Interval**: A 500ms interval pulls from the buffer, calculates Volume Weighted Average Price (VWAP), and updates the history state.
3.  **Ref History**: A secondary history ref tracks points for the chart to avoid unnecessary re-renders during state transitions.

## 🚀 Getting Started
1.  Select a cryptocurrency from the sidebar to begin the live stream.
3.  Allow the chart to buffer (at least 10 data points) before requesting an AI Market Analysis.

## 📈 Optimization Details
- **Linear Gradients**: Used for chart aesthetics with high performance.
- **Memoization**: Heavy calculations are handled outside the main render loop.
- **Sub-Component Updates**: The "Big Number" price display is updated frequently, while the expensive chart component is throttled.

---

*Built with ❤️ for high-performance trading interfaces.*
