"use client";

import { motion } from "framer-motion";
import { toast } from "sonner";
import { useState, Fragment } from "react";
import { RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

type Summary = { available: number; reserved: number; sold: number };

export function VipClient({ summary }: { summary: Summary }) {
  const [releasing, setReleasing] = useState(false);
  const total = summary.available + summary.reserved + summary.sold;

  async function bulkRelease() {
    setReleasing(true);
    const res = await fetch("/api/admin/vip/tables/bulk-release-expired", { method: "POST" });
    setReleasing(false);
    if (res.ok) {
      const data = await res.json();
      toast.success(`Released ${data.released} expired table${data.released !== 1 ? "s" : ""}`);
    } else {
      toast.error("Failed to release tables");
    }
  }

  const statCards = [
    { label: "Available", value: summary.available, color: "bg-emerald-500" },
    { label: "Reserved", value: summary.reserved, color: "bg-amber-500" },
    { label: "Sold", value: summary.sold, color: "bg-blue-500" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        {statCards.map((card, i) => (
          <Fragment key={card.label}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.08 }}
          >
            <Card>
              <CardContent className="p-5 text-center">
                <div className={`w-3 h-3 rounded-full ${card.color} mx-auto mb-2`} />
                <p className="text-3xl font-bold">{card.value}</p>
                <p className="text-xs text-muted-foreground mt-1">{card.label}</p>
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
            <span className="text-muted-foreground">{total - summary.available}/{total}</span>
          </div>
          <Progress value={total ? ((total - summary.available) / total) * 100 : 0} className="h-2" />
          <div className="flex justify-end">
            <Button size="sm" variant="outline" onClick={bulkRelease} disabled={releasing}>
              <RefreshCcw className={`mr-2 h-4 w-4 ${releasing ? "animate-spin" : ""}`} />
              Release Expired Reservations
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
