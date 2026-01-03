import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  TooltipProps
} from 'recharts';
import { AggregatedPoint } from '../types';

interface Props {
  data: AggregatedPoint[];
  color: string;
}

const CustomTooltip = ({ active, payload, label }: TooltipProps<number, string>) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-gray-900 border border-gray-700 p-3 rounded shadow-xl">
        <p className="text-gray-400 text-xs mb-1">
          {new Date(label).toLocaleTimeString()}
        </p>
        <p className="text-white font-mono font-bold">
          ${payload[0].value?.toFixed(2)}
        </p>
        <p className="text-gray-500 text-xs mt-1">
          Vol: {payload[0].payload.volume.toFixed(4)}
        </p>
      </div>
    );
  }
  return null;
};

export const TickerChart: React.FC<Props> = ({ data, color }) => {
  // Determine domain for Y-Axis to make the chart look dynamic (zoomed in)
  const prices = data.map(d => d.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const padding = (max - min) * 0.1; // 10% padding

  return (
    <div className="h-[400px] w-full mt-4 select-none">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
              <stop offset="95%" stopColor={color} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
          <XAxis 
            dataKey="time" 
            tickFormatter={(time) => new Date(time).toLocaleTimeString([], {minute: '2-digit', second:'2-digit'})}
            stroke="#6b7280"
            fontSize={12}
            tickMargin={10}
            minTickGap={50}
          />
          <YAxis 
            domain={[min - padding, max + padding]} 
            orientation="right"
            stroke="#6b7280"
            fontSize={12}
            tickFormatter={(val) => val.toFixed(2)}
            width={60}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area 
            type="monotone" 
            dataKey="price" 
            stroke={color} 
            fillOpacity={1} 
            fill="url(#colorPrice)" 
            isAnimationActive={false} // Disable animation for performance on high-freq updates
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};