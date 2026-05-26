"use client";

import { motion, type Variants } from "framer-motion";
import {
  ShoppingBag,
  TrendingUp,
  Table2,
  Users2,
  AlertTriangle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { RevenueChart } from "@/components/charts/revenue-chart";
import { OrdersByStatusChart } from "@/components/charts/orders-by-status-chart";
import { formatKES, formatDate } from "@/lib/utils";

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.3, ease: "easeOut" },
  }),
};

type Props = {
  stats: {
    totalOrders: number;
    todayOrders: number;
    monthOrders: number;
    monthRevenue: number;
    waitlistCount: number;
    availableTables: number;
  };
  ordersByStatus: { status: string; count: number }[];
  revenueByDay: { date: string; total: number }[];
  recentOrders: {
    orderNo: string;
    customerName: string | null;
    total: number | null;
    orderStatus: string | null;
    paymentStatus: string | null;
    createdAt: Date | null;
  }[];
  lowStock: { id: number; name: string; stock: number; shop: string | null }[];
};

const ORDER_STATUS_BADGE: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  pending: "outline",
  confirmed: "default",
  processing: "secondary",
  fulfilled: "default",
  cancelled: "destructive",
};

export function DashboardContent({
  stats,
  ordersByStatus,
  revenueByDay,
  recentOrders,
  lowStock,
}: Props) {
  const statCards = [
    {
      label: "Orders This Month",
      value: stats.monthOrders,
      sub: `${stats.todayOrders} today`,
      icon: ShoppingBag,
      accent: "text-blue-500",
    },
    {
      label: "Revenue This Month",
      value: formatKES(stats.monthRevenue),
      sub: "M-Pesa payments",
      icon: TrendingUp,
      accent: "text-primary",
    },
    {
      label: "VIP Tables Available",
      value: stats.availableTables,
      sub: "ready to book",
      icon: Table2,
      accent: "text-emerald-500",
    },
    {
      label: "Waitlist Signups",
      value: stats.waitlistCount,
      sub: "of 500 cap",
      icon: Users2,
      accent: "text-violet-500",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Blankets &amp; Wine — overview
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, i) => (
          <motion.div
            key={card.label}
            custom={i}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
          >
            <Card>
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                      {card.label}
                    </p>
                    <p className="text-2xl font-bold mt-1">{card.value}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {card.sub}
                    </p>
                  </div>
                  <div
                    className={`p-2 rounded-lg bg-muted/60 ${card.accent}`}
                  >
                    <card.icon className="h-5 w-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts row */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.3 }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-4"
      >
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Revenue (last 30 days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <RevenueChart data={revenueByDay} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Orders by Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <OrdersByStatusChart data={ordersByStatus} />
          </CardContent>
        </Card>
      </motion.div>

      {/* Bottom row */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45, duration: 0.3 }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-4"
      >
        {/* Recent orders */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Recent Orders</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {recentOrders.map((order) => (
                <div
                  key={order.orderNo}
                  className="flex items-center justify-between px-5 py-3 hover:bg-muted/40 transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium">{order.orderNo}</p>
                    <p className="text-xs text-muted-foreground">
                      {order.customerName ?? "—"} ·{" "}
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold">
                      {formatKES(order.total)}
                    </span>
                    <Badge
                      variant={
                        ORDER_STATUS_BADGE[order.orderStatus ?? "pending"]
                      }
                      className="text-xs"
                    >
                      {order.orderStatus}
                    </Badge>
                  </div>
                </div>
              ))}
              {recentOrders.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No orders yet
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Low stock */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              Low Stock
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {lowStock.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between px-5 py-3"
                >
                  <div>
                    <p className="text-sm font-medium">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.shop}</p>
                  </div>
                  <Badge
                    variant={p.stock === 0 ? "destructive" : "outline"}
                    className="text-xs"
                  >
                    {p.stock} left
                  </Badge>
                </div>
              ))}
              {lowStock.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-8">
                  All products well stocked
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
