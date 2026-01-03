import React, { useState } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { AggregatedPoint, AnalysisResult } from '../types';
import { RefreshCw, BrainCircuit, AlertTriangle } from 'lucide-react';

interface Props {
  data: AggregatedPoint[];
  symbol: string;
}

export const GeminiAnalyst: React.FC<Props> = ({ data, symbol }) => {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const analyzeMarket = async () => {
    if (data.length < 10) return;
    setLoading(true);
    setError(null);

    try {
      const apiKey = process.env.API_KEY;
      if (!apiKey) {
        throw new Error("API Key not found");
      }

      const ai = new GoogleGenAI({ apiKey });
      
      // Simplify data for token efficiency
      const simplifiedData = data.slice(-30).map(d => ({
        t: new Date(d.time).toLocaleTimeString(),
        p: d.price.toFixed(2),
        v: d.volume.toFixed(4)
      }));

      const prompt = `
        You are a senior technical analyst. Analyze the following recent price action (last 30 intervals) for ${symbol.toUpperCase()}.
        Data Format: {t: time, p: price, v: volume}
        Data: ${JSON.stringify(simplifiedData)}
        
        Provide a JSON response with:
        - trend: "bullish", "bearish", or "neutral"
        - confidence: number (0-100)
        - summary: A concise 2-sentence summary of the price action and volume anomalies.
        - keyLevels: An array of strings describing potential support/resistance levels.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              trend: { type: Type.STRING, enum: ["bullish", "bearish", "neutral"] },
              confidence: { type: Type.NUMBER },
              summary: { type: Type.STRING },
              keyLevels: { 
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            }
          }
        }
      });

      const resultText = response.text;
      if (resultText) {
        const parsed = JSON.parse(resultText) as AnalysisResult;
        setAnalysis(parsed);
      }
    } catch (e: any) {
      console.error(e);
      setError("Analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mt-6 shadow-2xl">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold flex items-center gap-2 text-indigo-400">
          <BrainCircuit className="w-6 h-6" />
          Gemini Market Insight
        </h3>
        <button
          onClick={analyzeMarket}
          disabled={loading || data.length < 10}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-sm font-medium transition-colors"
        >
          {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Analyze Trend'}
        </button>
      </div>

      {!analysis && !loading && !error && (
        <div className="text-gray-500 text-sm text-center py-4">
          Click "Analyze Trend" to generate real-time technical analysis based on the current chart data.
        </div>
      )}

      {error && (
        <div className="text-red-400 text-sm flex items-center gap-2 bg-red-900/20 p-3 rounded-lg">
          <AlertTriangle className="w-4 h-4" />
          {error}
        </div>
      )}

      {analysis && !loading && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className={`p-4 rounded-lg border ${
              analysis.trend === 'bullish' ? 'bg-emerald-900/20 border-emerald-800' :
              analysis.trend === 'bearish' ? 'bg-rose-900/20 border-rose-800' :
              'bg-gray-800 border-gray-700'
            }`}>
              <span className="text-xs uppercase tracking-wider text-gray-400">Detected Trend</span>
              <div className={`text-2xl font-bold mt-1 uppercase ${
                analysis.trend === 'bullish' ? 'text-emerald-400' :
                analysis.trend === 'bearish' ? 'text-rose-400' :
                'text-gray-300'
              }`}>
                {analysis.trend}
              </div>
            </div>
            
            <div className="p-4 rounded-lg bg-gray-800 border border-gray-700">
              <span className="text-xs uppercase tracking-wider text-gray-400">AI Confidence</span>
              <div className="text-2xl font-bold mt-1 text-blue-400">
                {analysis.confidence}%
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-semibold text-gray-300 mb-1">Executive Summary</h4>
              <p className="text-gray-400 leading-relaxed text-sm">
                {analysis.summary}
              </p>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-gray-300 mb-2">Key Levels to Watch</h4>
              <div className="flex flex-wrap gap-2">
                {analysis.keyLevels.map((level, idx) => (
                  <span key={idx} className="px-3 py-1 bg-gray-800 text-xs text-gray-300 rounded-full border border-gray-700">
                    {level}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};