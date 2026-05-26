"use client";

import { Chart } from "react-google-charts";

type StatusData = { status: string | null; count: number }[];

const STATUS_COLORS: Record<string, string> = {
  pending: "#f59e0b",
  confirmed: "#10b981",
  processing: "#3b82f6",
  fulfilled: "#8b5cf6",
  cancelled: "#ef4444",
};

export function OrdersByStatusChart({ data }: { data: StatusData }) {
  if (!data.length) return null;

  const chartData = [
    ["Status", "Count"],
    ...data.map((d) => [d.status ?? "unknown", d.count]),
  ];

  const colors = data.map((d) => STATUS_COLORS[d.status ?? ""] ?? "#94a3b8");

  return (
    <Chart
      chartType="PieChart"
      data={chartData}
      options={{
        pieHole: 0.45,
        legend: { position: "bottom", textStyle: { fontSize: 12 } },
        chartArea: { width: "90%", height: "75%" },
        colors,
        backgroundColor: "transparent",
        pieSliceBorderColor: "transparent",
        tooltip: { showColorCode: true },
      }}
      width="100%"
      height="280px"
    />
  );
}
