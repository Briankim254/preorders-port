"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { DataTable, Column } from "@/components/tables/data-table";
import { formatKES, formatDateTime } from "@/lib/utils";

type Transaction = {
  id: number;
  reference: string | null;
  paymentDesc: string | null;
  transCode: string | null;
  transAmount: string | null;
  createdAt: Date | null;
};

const columns: Column<Transaction>[] = [
  {
    key: "reference",
    header: "Reference",
    cell: (r) => (
      <span className="font-mono text-xs">{r.reference ?? "—"}</span>
    ),
  },
  {
    key: "transCode",
    header: "Trans Code",
    cell: (r) =>
      r.transCode ? (
        <Badge variant="outline" className="font-mono text-xs">
          {r.transCode}
        </Badge>
      ) : (
        <span className="text-muted-foreground">—</span>
      ),
  },
  {
    key: "paymentDesc",
    header: "Description",
    cell: (r) => (
      <span className="text-xs text-muted-foreground truncate max-w-[200px] block">
        {r.paymentDesc ?? "—"}
      </span>
    ),
  },
  {
    key: "transAmount",
    header: "Amount",
    cell: (r) => (
      <span className="font-semibold text-sm">
        {formatKES(r.transAmount ? parseFloat(r.transAmount) : null)}
      </span>
    ),
  },
  {
    key: "createdAt",
    header: "Date",
    cell: (r) => (
      <span className="text-xs text-muted-foreground">
        {formatDateTime(r.createdAt)}
      </span>
    ),
  },
];

export function TransactionsClient() {
  const [data, setData] = useState<Transaction[]>([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0, limit: 20 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const sp = new URLSearchParams({ page: String(page), limit: "20" });
    if (search) sp.set("search", search);
    const res = await fetch(`/api/admin/transactions?${sp}`);
    if (res.ok) {
      const json = await res.json();
      setData(json.data);
      setMeta(json.meta);
    }
    setLoading(false);
  }, [page, search]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);
  useEffect(() => {
    setPage(1);
  }, [search]);

  return (
    <div className="space-y-4">
      <motion.div
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap gap-3"
      >
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search reference or trans code…"
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </motion.div>

      <DataTable
        columns={columns}
        data={data}
        meta={meta}
        loading={loading}
        onPageChange={setPage}
        emptyMessage="No transactions found"
      />
    </div>
  );
}
