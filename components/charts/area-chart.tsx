"use client";

import {
  Area,
  AreaChart as RechartsAreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { ChartShell } from "./chart-shell";

export function AreaChart({
  title,
  data,
  xKey,
  series,
  windowLabel,
}: {
  title: string;
  data: Record<string, string | number | null>[];
  xKey: string;
  series: { key: string; color: string; label: string }[];
  windowLabel?: string;
}) {
  const empty = data.length === 0 || series.every((item) => data.every((row) => row[item.key] == null));
  return (
    <ChartShell title={title} windowLabel={windowLabel} empty={empty}>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <RechartsAreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
            <XAxis dataKey={xKey} tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            {series.map((item) => (
              <Area
                key={item.key}
                type="monotone"
                dataKey={item.key}
                name={item.label}
                stroke={item.color}
                fill={item.color}
                fillOpacity={0.15}
                connectNulls={false}
              />
            ))}
          </RechartsAreaChart>
        </ResponsiveContainer>
      </div>
    </ChartShell>
  );
}
