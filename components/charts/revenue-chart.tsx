"use client";

import { Chart } from "react-google-charts";

type RevenuePoint = { date: string; total: number };

export function RevenueChart({ data }: { data: RevenuePoint[] }) {
  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-[220px] text-sm text-muted-foreground">
        No revenue data yet
      </div>
    );
  }

  const chartData = [
    ["Date", "Revenue (KES)"],
    ...data.map((d) => [d.date, d.total]),
  ];

  return (
    <Chart
      chartType="AreaChart"
      data={chartData}
      options={{
        legend: "none",
        chartArea: { width: "90%", height: "78%" },
        colors: ["#84cc16"],
        backgroundColor: "transparent",
        hAxis: {
          textStyle: { fontSize: 11, color: "#94a3b8" },
          gridlines: { color: "transparent" },
        },
        vAxis: {
          textStyle: { fontSize: 11, color: "#94a3b8" },
          gridlines: { color: "#f1f5f9" },
          minValue: 0,
        },
        areaOpacity: 0.15,
        lineWidth: 2,
        tooltip: { isHtml: false },
      }}
      width="100%"
      height="220px"
    />
  );
}
