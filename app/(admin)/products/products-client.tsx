"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Plus, Search, Pencil, Package } from "lucide-react";
import { toast } from "sonner";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input as NumberInput } from "@/components/ui/input";
import { DataTable, Column } from "@/components/tables/data-table";
import { formatKES } from "@/lib/utils";

type Product = {
  id: number;
  name: string;
  slug: string;
  price: string;
  discountPrice: string | null;
  stock: number;
  isActive: number | null;
  shop: string | null;
  categoryName: string | null;
  categorySection: string | null;
};

type StockModalState = {
  productId: number;
  productName: string;
  currentStock: number;
} | null;

export function ProductsClient() {
  const router = useRouter();
  const [data, setData] = useState<Product[]>([]);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0, limit: 20 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [stockModal, setStockModal] = useState<StockModalState>(null);
  const [stockDelta, setStockDelta] = useState(0);
  const [stockReason, setStockReason] = useState("");
  const [savingStock, setSavingStock] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    const sp = new URLSearchParams({ page: String(page), limit: "20" });
    if (search) sp.set("search", search);
    const res = await fetch(`/api/admin/products?${sp}`);
    if (res.ok) {
      const json = await res.json();
      setData(json.data);
      setMeta(json.meta);
    }
    setLoading(false);
  }, [page, search]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);
  useEffect(() => {
    setPage(1);
  }, [search]);

  async function saveStock() {
    if (!stockModal) return;
    setSavingStock(true);
    const res = await fetch(
      `/api/admin/products/${stockModal.productId}/stock`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ delta: stockDelta, reason: stockReason }),
      },
    );
    setSavingStock(false);
    if (res.ok) {
      toast.success("Stock updated");
      setStockModal(null);
      setStockDelta(0);
      setStockReason("");
      fetchProducts();
    } else {
      toast.error("Failed to update stock");
    }
  }

  const columns: Column<Product>[] = [
    {
      key: "name",
      header: "Product",
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center">
            <Package className="h-4 w-4 text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm font-medium">{row.name}</p>
            <p className="text-xs text-muted-foreground">
              {row.categoryName} · {row.shop}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "price",
      header: "Price",
      cell: (row) => (
        <div>
          <p className="text-sm font-semibold">
            {formatKES(parseFloat(row.price))}
          </p>
          {row.discountPrice && (
            <p className="text-xs text-muted-foreground line-through">
              {formatKES(parseFloat(row.discountPrice))}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "stock",
      header: "Stock",
      cell: (row) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setStockModal({
              productId: row.id,
              productName: row.name,
              currentStock: row.stock,
            });
            setStockDelta(0);
            setStockReason("");
          }}
          className="group flex items-center gap-1.5"
        >
          <Badge
            variant={
              row.stock === 0
                ? "destructive"
                : row.stock <= 3
                  ? "outline"
                  : "secondary"
            }
            className="text-xs"
          >
            {row.stock}
          </Badge>
          <Pencil className="h-3 w-3 opacity-0 group-hover:opacity-50 transition-opacity" />
        </button>
      ),
    },
    {
      key: "section",
      header: "Section",
      cell: (row) => (
        <Badge variant="outline" className="text-xs capitalize">
          {row.categorySection}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap gap-3 items-center"
      >
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search products…"
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button
          size="sm"
          onClick={() => router.push("/products/new")}
          className="ml-auto"
        >
          <Plus className="mr-2 h-4 w-4" /> Add Product
        </Button>
      </motion.div>

      <DataTable
        columns={columns}
        data={data}
        meta={meta}
        loading={loading}
        onPageChange={setPage}
        onRowClick={(row) => router.push(`/products/${row.id}`)}
        emptyMessage="No products found"
      />

      <Dialog
        open={!!stockModal}
        onOpenChange={(o) => !o && setStockModal(null)}
      >
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Adjust Stock — {stockModal?.productName}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <p className="text-xs text-muted-foreground mb-1">
                Current stock: {stockModal?.currentStock}
              </p>
              <p className="text-sm font-medium">Delta (+/-)</p>
              <div className="flex items-center gap-2 mt-1.5">
                <Button
                  size="icon"
                  variant="outline"
                  className="h-8 w-8"
                  onClick={() => setStockDelta((d) => d - 1)}
                >
                  −
                </Button>
                <Input
                  type="number"
                  value={stockDelta}
                  onChange={(e) => setStockDelta(parseInt(e.target.value) || 0)}
                  className="text-center w-20"
                />
                <Button
                  size="icon"
                  variant="outline"
                  className="h-8 w-8"
                  onClick={() => setStockDelta((d) => d + 1)}
                >
                  +
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                New stock:{" "}
                {Math.max(0, (stockModal?.currentStock ?? 0) + stockDelta)}
              </p>
            </div>
            <div>
              <p className="text-sm font-medium mb-1.5">Reason (optional)</p>
              <Input
                placeholder="e.g. restock, sold out, correction…"
                value={stockReason}
                onChange={(e) => setStockReason(e.target.value)}
              />
            </div>
            <Button
              className="w-full"
              onClick={saveStock}
              disabled={savingStock || stockDelta === 0}
            >
              {savingStock ? "Saving…" : "Save"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
