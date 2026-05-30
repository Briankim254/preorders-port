"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DataTable, Column } from "@/components/tables/data-table";
import { formatKES, formatDateTime } from "@/lib/utils";

type Payment = {
  id: number;
  orderRef: string | null;
  trxId: string | null;
  paymentMethod: string | null;
  paymentStatus: string | null;
  paymentStatusDesc: string | null;
  paymentTotal: string | null;
  createdAt: Date | null;
};

type FailedPayment = Payment & {
  customerName: string | null;
  email: string | null;
  phone: string | null;
};

const paymentColumns: Column<Payment>[] = [
  {
    key: "orderRef",
    header: "Order Ref",
    cell: (r) => <span className="font-mono text-xs">{r.orderRef}</span>,
  },
  {
    key: "trxId",
    header: "Txn ID",
    cell: (r) => (
      <span className="font-mono text-xs truncate max-w-[120px] block">
        {r.trxId ?? "—"}
      </span>
    ),
  },
  {
    key: "method",
    header: "Method",
    cell: (r) => (
      <Badge variant="outline" className="text-xs uppercase">
        {r.paymentMethod ?? "—"}
      </Badge>
    ),
  },
  {
    key: "status",
    header: "Status",
    cell: (r) => (
      <Badge
        variant={
          r.paymentStatus === "success"
            ? "default"
            : r.paymentStatus === "failed"
              ? "destructive"
              : "outline"
        }
        className="text-xs capitalize"
      >
        {r.paymentStatus ?? "—"}
      </Badge>
    ),
  },
  {
    key: "amount",
    header: "Amount",
    cell: (r) => (
      <span className="font-semibold text-sm">
        {formatKES(r.paymentTotal ? parseFloat(r.paymentTotal) : null)}
      </span>
    ),
  },
  {
    key: "date",
    header: "Date",
    cell: (r) => (
      <span className="text-xs text-muted-foreground">
        {formatDateTime(r.createdAt)}
      </span>
    ),
  },
];

function PaymentsTable() {
  const [data, setData] = useState<Payment[]>([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0, limit: 20 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("success");
  const [page, setPage] = useState(1);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const sp = new URLSearchParams({ page: String(page) });
    if (search) sp.set("search", search);
    if (status !== "all") sp.set("status", status);
    const res = await fetch(`/api/admin/payments?${sp}`);
    if (res.ok) {
      const json = await res.json();
      setData(json.data);
      setMeta(json.meta);
    }
    setLoading(false);
  }, [page, search, status]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);
  useEffect(() => {
    setPage(1);
  }, [search, status]);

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
            placeholder="Search order ref or txn ID…"
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-[140px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="success">Success</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
          </SelectContent>
        </Select>
      </motion.div>
      <DataTable
        columns={paymentColumns}
        data={data}
        meta={meta}
        loading={loading}
        onPageChange={setPage}
      />
    </div>
  );
}

function FailedPaymentsTable() {
  const [data, setData] = useState<FailedPayment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/payments/failed")
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      });
  }, []);

  const cols: Column<FailedPayment>[] = [
    ...paymentColumns,
    {
      key: "customer",
      header: "Customer",
      cell: (r) => (
        <div>
          <p className="text-sm">{r.customerName ?? "—"}</p>
          <p className="text-xs text-muted-foreground">{r.phone}</p>
        </div>
      ),
    },
    {
      key: "reason",
      header: "Reason",
      cell: (r) => (
        <span className="text-xs text-muted-foreground truncate max-w-[160px] block">
          {r.paymentStatusDesc ?? "—"}
        </span>
      ),
    },
  ];

  return (
    <DataTable
      columns={cols}
      data={data}
      loading={loading}
      emptyMessage="No failed payments"
    />
  );
}

export function PaymentsClient() {
  return (
    <Tabs defaultValue="all">
      <TabsList>
        <TabsTrigger value="all">Successful Payments</TabsTrigger>
        <TabsTrigger value="failed">Failed</TabsTrigger>
      </TabsList>
      <TabsContent value="all" className="mt-4">
        <PaymentsTable />
      </TabsContent>
      <TabsContent value="failed" className="mt-4">
        <FailedPaymentsTable />
      </TabsContent>
    </Tabs>
  );
}
