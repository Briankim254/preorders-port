"use client";

import { useState, Fragment } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Unlock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDate } from "@/lib/utils";

type Table = {
  id: number;
  tableCode: string | null;
  pool: string | null;
  status: string | null;
  reservedByOrder: number | null;
  reservedAt: Date | null;
};

const STATUS_BADGE: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  available: "default",
  reserved: "outline",
  sold: "secondary",
};

export function VipTablesClient({ initialData }: { initialData: Table[] }) {
  const [tables, setTables] = useState(initialData);
  const [filter, setFilter] = useState("all");
  const [releasing, setReleasing] = useState<number | null>(null);

  async function releaseTable(id: number) {
    setReleasing(id);
    const res = await fetch(`/api/admin/vip/tables/${id}/release`, { method: "PATCH" });
    setReleasing(null);
    if (res.ok) {
      setTables((prev) =>
        prev.map((t) =>
          t.id === id ? { ...t, status: "available", reservedByOrder: null, reservedAt: null } : t
        )
      );
      toast.success("Table released");
    } else {
      toast.error("Failed to release table");
    }
  }

  const filtered = filter === "all" ? tables : tables.filter((t) => t.status === filter);

  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-[160px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Tables</SelectItem>
            <SelectItem value="available">Available</SelectItem>
            <SelectItem value="reserved">Reserved</SelectItem>
            <SelectItem value="sold">Sold</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map((table, i) => (
          <Fragment key={table.id}>
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className="border border-border rounded-xl p-4 bg-card hover:bg-muted/30 transition-colors"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="font-mono font-bold text-lg">{table.tableCode}</p>
                <p className="text-xs text-muted-foreground capitalize">{table.pool} pool</p>
              </div>
              <Badge variant={STATUS_BADGE[table.status ?? ""] ?? "outline"} className="capitalize">
                {table.status}
              </Badge>
            </div>
            {table.reservedByOrder && (
              <p className="text-xs text-muted-foreground mt-2">
                Order #{table.reservedByOrder} · {formatDate(table.reservedAt)}
              </p>
            )}
            {table.status === "reserved" && (
              <Button
                size="sm"
                variant="outline"
                className="w-full mt-3 h-7 text-xs"
                onClick={() => releaseTable(table.id)}
                disabled={releasing === table.id}
              >
                <Unlock className="mr-1.5 h-3 w-3" />
                {releasing === table.id ? "Releasing…" : "Release"}
              </Button>
            )}
          </motion.div>
          </Fragment>
        ))}
      </div>
    </div>
  );
}
