"use client";

import { motion } from "framer-motion";
import { Fragment, useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

type Summary = { available: number; reserved: number; sold: number };

export function VipClient({ summary: initialSummary }: { summary: Summary }) {
  const [summary, setSummary] = useState(initialSummary);
  const total = summary.available + summary.reserved + summary.sold;
  const occupied = summary.reserved + summary.sold;

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/vip/seating-summary");
      if (res.ok) {
        const data = await res.json();
        const counts = data.statusCounts as { status: string; count: number }[];
        setSummary({
          available: counts.find((c) => c.status === "available")?.count ?? 0,
          reserved: counts.find((c) => c.status === "reserved")?.count ?? 0,
          sold: counts.find((c) => c.status === "sold")?.count ?? 0,
        });
        toast("VIP data refreshed", { duration: 1500 });
      }
    } catch {
      // silent fail on background refresh
    }
  }, []);

  useEffect(() => {
    const interval = setInterval(refresh, 30_000);
    return () => clearInterval(interval);
  }, [refresh]);

  const statCards = [
    { label: "Total", value: total, color: "bg-slate-500" },
    { label: "Reserved", value: summary.reserved, color: "bg-amber-500" },
    { label: "Sold", value: summary.sold, color: "bg-blue-500" },
    { label: "Available", value: summary.available, color: "bg-emerald-500" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {statCards.map((card, i) => (
          <Fragment key={card.label}>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.08 }}
            >
              <Card>
                <CardContent className="p-5 text-center">
                  <div
                    className={`w-3 h-3 rounded-full ${card.color} mx-auto mb-2`}
                  />
                  <p className="text-3xl font-bold">{card.value}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {card.label}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </Fragment>
        ))}
      </div>

      <Card>
        <CardContent className="p-5 space-y-3">
          <div className="flex justify-between text-sm">
            <span className="font-medium">Table Occupancy</span>
            <span className="text-muted-foreground">
              {occupied}/{total}
            </span>
          </div>
          <Progress
            value={total ? (occupied / total) * 100 : 0}
            className="h-2"
          />
        </CardContent>
      </Card>
    </div>
  );
}
