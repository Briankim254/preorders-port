"use client";

import { useState, Fragment } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Store } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

type Shop = { id: number; name: string | null; slug: string; isActive: number; createdAt: Date | null };

export function ShopsClient({ initialData }: { initialData: Shop[] }) {
  const [shops, setShops] = useState(initialData);

  async function toggleActive(id: number, current: number) {
    const res = await fetch(`/api/admin/shops/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !current }),
    });
    if (res.ok) {
      setShops((prev) => prev.map((s) => (s.id === id ? { ...s, isActive: current ? 0 : 1 } : s)));
      toast.success("Shop updated");
    }
  }

  return (
    <div className="grid gap-3">
      {shops.map((shop, i) => (
        <Fragment key={shop.id}>
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.06 }}
        >
          <Card>
            <CardContent className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center">
                  <Store className="h-4 w-4 text-muted-foreground" />
                </div>
                <div>
                  <p className="font-medium">{shop.name ?? shop.slug}</p>
                  <p className="text-xs text-muted-foreground font-mono">{shop.slug} · {formatDate(shop.createdAt)}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={shop.isActive ? "default" : "secondary"} className="text-xs">
                  {shop.isActive ? "Active" : "Inactive"}
                </Badge>
                <Switch
                  checked={!!shop.isActive}
                  onCheckedChange={() => toggleActive(shop.id, shop.isActive)}
                />
              </div>
            </CardContent>
          </Card>
        </motion.div>
        </Fragment>
      ))}
    </div>
  );
}
