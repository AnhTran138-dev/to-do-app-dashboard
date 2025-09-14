import * as React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { cn } from "@/lib/utils";

interface TrendData {
  date: string;
  completed: number;
  created: number;
}

interface DashboardTrendChartProps {
  data: TrendData[];
  className?: string;
}

// interface Entry {
//   name: string;
//   value: number;
//   color: string;
// }

// interface CustomTooltipProps {
//   active: boolean;
//   payload: Entry[];
//   label: string;
// }

// const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
//   if (active && payload && payload.length) {
//     return (
//       <div className="bg-gray-800 border border-gray-700 rounded-lg p-3 shadow-lg">
//         <p className="text-white font-medium mb-2">{label}</p>
//         {payload.map((entry: Entry, index: number) => (
//           <p key={index} className="text-gray-300">
//             <span style={{ color: entry.color }}>{entry.name}:</span>{' '}
//             <span className="text-white font-semibold">{entry.value}</span>
//           </p>
//         ))}
//       </div>
//     );
//   }
//   return null;
// };

export const DashboardTrendChart: React.FC<DashboardTrendChartProps> = ({
  data,
  className,
}) => {
  return (
    <div className={cn("bg-gray-800/50 rounded-lg p-3 md:p-4", className)}>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
        <h3 className="text-sm font-semibold text-white">
          <span className="block sm:hidden">Xu hướng (7 ngày)</span>
          <span className="hidden sm:block">
            Xu hướng nhiệm vụ (7 ngày qua)
          </span>
        </h3>
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-green-500" />
            <span className="text-xs text-gray-300">Hoàn thành</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-blue-500" />
            <span className="text-xs text-gray-300">Tạo mới</span>
          </div>
        </div>
      </div>

      <div className="h-48 sm:h-56 md:h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#374151"
              opacity={0.3}
            />
            <XAxis
              dataKey="date"
              stroke="#9CA3AF"
              fontSize={10}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              stroke="#9CA3AF"
              fontSize={10}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
              width={25}
            />
            {/* <Tooltip content={<CustomTooltip active={active} payload={payload} label={label} />} /> */}
            <Line
              type="monotone"
              dataKey="completed"
              stroke="#10B981"
              strokeWidth={2}
              dot={{ fill: "#10B981", strokeWidth: 1, r: 3 }}
              activeDot={{ r: 5, stroke: "#10B981", strokeWidth: 2 }}
              name="Nhiệm vụ hoàn thành"
            />
            <Line
              type="monotone"
              dataKey="created"
              stroke="#3B82F6"
              strokeWidth={2}
              dot={{ fill: "#3B82F6", strokeWidth: 1, r: 3 }}
              activeDot={{ r: 5, stroke: "#3B82F6", strokeWidth: 2 }}
              name="Nhiệm vụ tạo mới"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
