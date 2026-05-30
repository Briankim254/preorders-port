"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Search, Download, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DataTable, Column } from "@/components/tables/data-table";
import { formatKES, formatDateTime, maskPhone } from "@/lib/utils";

type Order = {
  id: number;
  orderNo: string;
  customerName: string | null;
  email: string | null;
  phone: string | null;
  tableCode: string | null;
  total: string | null;
  paymentStatus: string | null;
  orderStatus: string | null;
  shopId: number | null;
  shopName: string | null;
  createdAt: Date | null;
};

const STATUS_BADGE: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  pending: "outline",
  confirmed: "default",
  processing: "secondary",
  fulfilled: "default",
  cancelled: "destructive",
};

const PAYMENT_BADGE: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  success: "default",
  failed: "destructive",
  expired: "outline",
  "no-match": "outline",
};

const columns: Column<Order>[] = [
  {
    key: "orderNo",
    header: "Order",
    cell: (row) => (
      <span className="font-mono font-medium text-xs">{row.orderNo}</span>
    ),
  },
  {
    key: "customer",
    header: "Customer",
    cell: (row) => (
      <div>
        <p className="text-sm font-medium">{row.customerName ?? "—"}</p>
        <p className="text-xs text-muted-foreground">{maskPhone(row.phone)}</p>
      </div>
    ),
  },
  {
    key: "shop",
    header: "Shop",
    cell: (row) =>
      row.shopName ? (
        <Badge variant="secondary" className="text-xs capitalize">
          {row.shopName}
        </Badge>
      ) : (
        "—"
      ),
  },
  {
    key: "tableCode",
    header: "Table",
    cell: (row) =>
      row.tableCode ? (
        <Badge variant="outline" className="font-mono text-xs">
          {row.tableCode}
        </Badge>
      ) : (
        "—"
      ),
  },
  {
    key: "total",
    header: "Amount",
    cell: (row) => (
      <span className="font-semibold text-sm">
        {formatKES(row.total ? parseFloat(row.total) : null)}
      </span>
    ),
  },
  {
    key: "paymentStatus",
    header: "Payment",
    cell: (row) => (
      <Badge
        variant={PAYMENT_BADGE[row.paymentStatus ?? ""] ?? "outline"}
        className="text-xs capitalize"
      >
        {row.paymentStatus ?? "—"}
      </Badge>
    ),
  },
  {
    key: "orderStatus",
    header: "Status",
    cell: (row) => (
      <Badge
        variant={STATUS_BADGE[row.orderStatus ?? ""] ?? "outline"}
        className="text-xs capitalize"
      >
        {row.orderStatus ?? "—"}
      </Badge>
    ),
  },
  {
    key: "createdAt",
    header: "Date",
    cell: (row) => (
      <span className="text-xs text-muted-foreground">
        {formatDateTime(row.createdAt)}
      </span>
    ),
  },
];

export function OrdersClient() {
  const router = useRouter();
  const [data, setData] = useState<Order[]>([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0, limit: 20 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [orderStatus, setOrderStatus] = useState("all");
  const [paymentStatus, setPaymentStatus] = useState("all");
  const [shopFilter, setShopFilter] = useState("all");
  const [page, setPage] = useState(1);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    const sp = new URLSearchParams({ page: String(page), limit: "20" });
    if (search) sp.set("search", search);
    if (orderStatus !== "all") sp.set("orderStatus", orderStatus);
    if (paymentStatus !== "all") sp.set("paymentStatus", paymentStatus);
    if (shopFilter !== "all") sp.set("shopId", shopFilter);

    const res = await fetch(`/api/admin/orders?${sp}`);
    if (res.ok) {
      const json = await res.json();
      setData(json.data);
      setMeta(json.meta);
    }
    setLoading(false);
  }, [page, search, orderStatus, paymentStatus, shopFilter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setPage(1);
  }, [search, orderStatus, paymentStatus, shopFilter]);

  function handleExport() {
    window.open("/api/admin/orders/export", "_blank");
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap gap-3 items-center"
      >
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search order, customer, phone…"
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <Select value={orderStatus} onValueChange={setOrderStatus}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Order Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="processing">Processing</SelectItem>
            <SelectItem value="fulfilled">Fulfilled</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>

        <Select value={paymentStatus} onValueChange={setPaymentStatus}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Payment Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Payments</SelectItem>
            <SelectItem value="success">Success</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
            <SelectItem value="expired">Expired</SelectItem>
            <SelectItem value="no-match">No Match</SelectItem>
          </SelectContent>
        </Select>

        <Select value={shopFilter} onValueChange={setShopFilter}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Shop" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Shops</SelectItem>
            <SelectItem value="1">VIP</SelectItem>
            <SelectItem value="2">Merchandise</SelectItem>
            <SelectItem value="3">Bar</SelectItem>
          </SelectContent>
        </Select>

        <Button
          variant="outline"
          size="sm"
          onClick={handleExport}
          className="ml-auto"
        >
          <Download className="mr-2 h-4 w-4" />
          Export CSV
        </Button>
      </motion.div>

      <DataTable
        columns={columns}
        data={data}
        meta={meta}
        loading={loading}
        onPageChange={setPage}
        onRowClick={(row) => router.push(`/orders/${row.orderNo}`)}
        emptyMessage="No orders found"
      />
    </div>
  );
}
