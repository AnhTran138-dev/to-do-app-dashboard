import * as React from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { cn } from "@/lib/utils";

interface PieChartData {
  name: string;
  value: number;
  count: number;
  color: string;
}

interface PieChartDisplayProps {
  data: PieChartData[];
  title: string;
  className?: string;
}

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-3 shadow-lg">
        <p className="text-white font-medium">{data.name}</p>
        <p className="text-gray-300">
          Số lượng: <span className="text-white font-semibold">{data.count}</span>
        </p>
        <p className="text-gray-300">
          Tỷ lệ: <span className="text-white font-semibold">{data.value}%</span>
        </p>
      </div>
    );
  }
  return null;
};

const CustomLegend = ({ payload }: any) => {
  return (
    <div className="flex flex-wrap justify-center gap-2 mt-2">
      {payload.map((entry: any, index: number) => (
        <div key={index} className="flex items-center gap-1">
          <div 
            className="w-3 h-3 rounded-full" 
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-xs text-gray-300">{entry.value}</span>
        </div>
      ))}
    </div>
  );
};

export const PieChartDisplay: React.FC<PieChartDisplayProps> = ({
  data,
  title,
  className,
}) => {
  return (
    <div className={cn("bg-gray-800/50 rounded-lg p-4", className)}>
      <h3 className="text-sm font-semibold text-white mb-4 text-center">{title}</h3>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              outerRadius={60}
              paddingAngle={2}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend content={<CustomLegend />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
