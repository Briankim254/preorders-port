"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Plus, Car } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DataTable, Column } from "@/components/tables/data-table";
import { formatDate } from "@/lib/utils";

type CarPass = {
  id: number;
  passCode: string;
  status: string | null;
  description: string | null;
  createdAt: Date | null;
};

const STATUS_BADGE: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  available: "default",
  allocated: "secondary",
  used: "outline",
  expired: "destructive",
};

export function CarPassesClient({ statusCounts }: { statusCounts: { status: string; count: number }[] }) {
  const [data, setData] = useState<CarPass[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [bulkModal, setBulkModal] = useState(false);
  const [newCodes, setNewCodes] = useState("");
  const [creating, setCreating] = useState(false);

  const total = statusCounts.reduce((a, b) => a + b.count, 0);
  const allocated = statusCounts.find((s) => s.status === "allocated")?.count ?? 0;

  const fetchData = useCallback(async () => {
    setLoading(true);
    const sp = filter !== "all" ? `?status=${filter}` : "";
    const res = await fetch(`/api/admin/car-passes${sp}`);
    if (res.ok) setData(await res.json());
    setLoading(false);
  }, [filter]);

  useEffect(() => { fetchData(); }, [fetchData]);

  async function createPasses() {
    const codes = newCodes.split(/[\n,]+/).map((c) => c.trim()).filter(Boolean);
    if (!codes.length) return;
    setCreating(true);
    const res = await fetch("/api/admin/car-passes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ codes }),
    });
    setCreating(false);
    if (res.ok) {
      toast.success(`Created ${codes.length} car pass${codes.length !== 1 ? "es" : ""}`);
      setBulkModal(false);
      setNewCodes("");
      fetchData();
    } else {
      toast.error("Failed to create passes");
    }
  }

  const columns: Column<CarPass>[] = [
    { key: "code", header: "Pass Code", cell: (r) => <span className="font-mono font-bold">{r.passCode}</span> },
    {
      key: "status",
      header: "Status",
      cell: (r) => (
        <Badge variant={STATUS_BADGE[r.status ?? ""] ?? "outline"} className="text-xs capitalize">
          {r.status}
        </Badge>
      ),
    },
    { key: "desc", header: "Description", cell: (r) => <span className="text-sm text-muted-foreground">{r.description ?? "—"}</span> },
    { key: "date", header: "Created", cell: (r) => <span className="text-xs text-muted-foreground">{formatDate(r.createdAt)}</span> },
  ];

  return (
    <div className="space-y-4">
      <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}>
        <Card>
          <CardContent className="p-5 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-medium">Allocation Rate</span>
              <span className="text-muted-foreground">{allocated}/{total} allocated</span>
            </div>
            <Progress value={total ? (allocated / total) * 100 : 0} className="h-2" />
          </CardContent>
        </Card>
      </motion.div>

      <div className="flex flex-wrap gap-3 items-center">
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-[160px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Passes</SelectItem>
            <SelectItem value="available">Available</SelectItem>
            <SelectItem value="allocated">Allocated</SelectItem>
            <SelectItem value="used">Used</SelectItem>
            <SelectItem value="expired">Expired</SelectItem>
          </SelectContent>
        </Select>
        <Button size="sm" className="ml-auto" onClick={() => setBulkModal(true)}>
          <Plus className="mr-2 h-4 w-4" /> Add Passes
        </Button>
      </div>

      <DataTable columns={columns} data={data} loading={loading} emptyMessage="No car passes found" />

      <Dialog open={bulkModal} onOpenChange={setBulkModal}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Add Car Passes</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <p className="text-sm font-medium mb-1.5">Pass codes (comma or newline separated)</p>
              <textarea
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm min-h-[100px] font-mono resize-none focus:outline-none focus:ring-1 focus:ring-ring"
                placeholder="CP46, CP47, CP48…"
                value={newCodes}
                onChange={(e) => setNewCodes(e.target.value)}
              />
            </div>
            <Button className="w-full" onClick={createPasses} disabled={creating || !newCodes.trim()}>
              {creating ? "Creating…" : "Create Passes"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
