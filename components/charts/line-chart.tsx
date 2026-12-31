"use client";

import {
  CartesianGrid,
  Line,
  LineChart as RechartsLineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { ChartShell } from "./chart-shell";

export function LineChart({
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
  const empty = data.length === 0;
  return (
    <ChartShell title={title} windowLabel={windowLabel} empty={empty}>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <RechartsLineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
            <XAxis dataKey={xKey} tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            {series.map((item) => (
              <Line
                key={item.key}
                type="monotone"
                dataKey={item.key}
                name={item.label}
                stroke={item.color}
                dot={false}
                connectNulls={false}
              />
            ))}
          </RechartsLineChart>
        </ResponsiveContainer>
      </div>
    </ChartShell>
  );
}
