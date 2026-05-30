"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Mail,
  Car,
  Table2,
  CheckCircle2,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { formatKES, formatDateTime, maskPhone, maskEmail } from "@/lib/utils";

type Props = {
  order: {
    id: number;
    orderNo: string;
    customerName: string | null;
    email: string | null;
    phone: string | null;
    tableCode: string | null;
    total: number | null;
    paymentStatus: string | null;
    orderStatus: string | null;
    emailSent: string | null;
    isParent: number | null;
    parentOrderId: number | null;
    createdAt: Date | null;
    updatedAt: Date | null;
  };
  items: {
    id: number;
    productName: string | null;
    quantity: number | null;
    price: number | null;
  }[];
  payments: {
    id: number;
    trxId: string | null;
    paymentMethod: string | null;
    paymentStatus: string | null;
    paymentTotal: number | null;
    createdAt: Date | null;
  }[];
  carPasses: {
    passCode: string;
    status: string | null;
    allocatedAt: Date | null;
  }[];
  tableInfo: {
    tableCode: string | null;
    pool: string | null;
    status: string | null;
  } | null;
  childOrders: {
    orderNo: string;
    total: number | null;
    orderStatus: string | null;
  }[];
};

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "fulfilled",
  "cancelled",
] as const;

export function OrderDetailClient({
  order,
  items,
  payments,
  carPasses,
  tableInfo,
  childOrders,
}: Props) {
  const [currentStatus, setCurrentStatus] = useState(
    order.orderStatus ?? "pending",
  );
  const [saving, setSaving] = useState(false);
  const [resending, setResending] = useState(false);
  const [showContact, setShowContact] = useState(false);

  async function handleStatusChange(newStatus: string) {
    setSaving(true);
    const res = await fetch(`/api/admin/orders/${order.orderNo}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    setSaving(false);
    if (res.ok) {
      setCurrentStatus(newStatus);
      toast.success("Order status updated");
    } else {
      toast.error("Failed to update status");
    }
  }

  async function handleResendEmail() {
    setResending(true);
    const res = await fetch(`/api/admin/orders/${order.orderNo}/resend-email`, {
      method: "POST",
    });
    setResending(false);
    if (res.ok) {
      toast.success(`Confirmation email sent to ${order.email}`);
    } else {
      const err = await res.json();
      toast.error(err.error ?? "Failed to send email");
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-4"
    >
      {/* Summary strip */}
      <div className="flex flex-wrap gap-3 items-center justify-between p-4 rounded-xl bg-muted/40 border border-border">
        <div className="flex flex-wrap gap-3">
          <div>
            <p className="text-xs text-muted-foreground">Amount</p>
            <p className="font-bold text-lg">{formatKES(order.total)}</p>
          </div>
          <Separator orientation="vertical" className="h-10" />
          <div>
            <p className="text-xs text-muted-foreground">Payment</p>
            <Badge
              variant={
                order.paymentStatus === "success" ? "default" : "destructive"
              }
              className="mt-0.5"
            >
              {order.paymentStatus ?? "—"}
            </Badge>
          </div>
          <Separator orientation="vertical" className="h-10" />
          <div>
            <p className="text-xs text-muted-foreground">Status</p>
            <div className="flex items-center gap-2 mt-0.5">
              <Select
                value={currentStatus}
                onValueChange={handleStatusChange}
                disabled={saving}
              >
                <SelectTrigger className="h-7 w-[150px] text-xs">
                  {saving ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <SelectValue />
                  )}
                </SelectTrigger>
                <SelectContent>
                  {ORDER_STATUSES.map((s) => (
                    <SelectItem
                      key={s}
                      value={s}
                      className="text-xs capitalize"
                    >
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          {order.emailSent === "1" && (
            <Badge variant="secondary" className="text-xs gap-1">
              <CheckCircle2 className="h-3 w-3" /> Email sent
            </Badge>
          )}
          <Button
            size="sm"
            variant="outline"
            onClick={handleResendEmail}
            disabled={resending || !order.email}
          >
            {resending ? (
              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
            ) : (
              <Mail className="mr-1.5 h-3.5 w-3.5" />
            )}
            Resend Email
          </Button>
        </div>
      </div>

      <Tabs defaultValue="info">
        <TabsList>
          <TabsTrigger value="info">Customer</TabsTrigger>
          <TabsTrigger value="items">Items</TabsTrigger>
          <TabsTrigger value="payment">Payment</TabsTrigger>
          <TabsTrigger value="table">Table & Passes</TabsTrigger>
        </TabsList>

        <TabsContent value="info" className="mt-4">
          <Card>
            <CardContent className="pt-5">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm font-medium text-muted-foreground">
                  Contact Information
                </p>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 gap-1.5 text-xs"
                  onClick={() => setShowContact(!showContact)}
                >
                  {showContact ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                  {showContact ? "Hide" : "Show"}
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                {[
                  { label: "Name", value: order.customerName },
                  {
                    label: "Email",
                    value: showContact ? order.email : maskEmail(order.email),
                  },
                  {
                    label: "Phone",
                    value: showContact ? order.phone : maskPhone(order.phone),
                  },
                  { label: "Table Code", value: order.tableCode },
                  { label: "Created", value: formatDateTime(order.createdAt) },
                  { label: "Updated", value: formatDateTime(order.updatedAt) },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="font-medium mt-0.5">{value ?? "—"}</p>
                  </div>
                ))}
                {childOrders.length > 0 && (
                  <div className="col-span-2">
                    <p className="text-xs text-muted-foreground">
                      Child Orders
                    </p>
                    <div className="flex gap-2 mt-1 flex-wrap">
                      {childOrders.map((c) => (
                        <Badge
                          key={c.orderNo}
                          variant="outline"
                          className="font-mono text-xs"
                        >
                          {c.orderNo} · {c.orderStatus}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="items" className="mt-4">
          <Card>
            <CardContent className="pt-5 divide-y divide-border">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between py-3 text-sm"
                >
                  <div>
                    <p className="font-medium">
                      {item.productName ?? "Unknown Product"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Qty: {item.quantity}
                    </p>
                  </div>
                  <p className="font-semibold">{formatKES(item.price)}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payment" className="mt-4">
          <div className="space-y-3">
            {payments.map((p) => (
              <Card key={p.id}>
                <CardContent className="pt-5 grid grid-cols-2 gap-3 text-sm">
                  {[
                    { label: "Transaction ID", value: p.trxId },
                    { label: "Method", value: p.paymentMethod },
                    { label: "Status", value: p.paymentStatus },
                    { label: "Amount", value: formatKES(p.paymentTotal) },
                    { label: "Date", value: formatDateTime(p.createdAt) },
                  ].map(({ label, value }) => (
                    <div key={label}>
                      <p className="text-xs text-muted-foreground">{label}</p>
                      <p className="font-medium mt-0.5">{value ?? "—"}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
            {payments.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-8">
                No payment records
              </p>
            )}
          </div>
        </TabsContent>

        <TabsContent value="table" className="mt-4">
          <div className="space-y-4">
            {tableInfo && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Table2 className="h-4 w-4" />
                    Table {tableInfo.tableCode}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground">Pool</p>
                    <p className="font-medium capitalize">{tableInfo.pool}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Status</p>
                    <Badge
                      variant="outline"
                      className="text-xs capitalize mt-0.5"
                    >
                      {tableInfo.status}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            )}

            {carPasses.length > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Car className="h-4 w-4" />
                    Car Passes ({carPasses.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0 divide-y divide-border">
                  {carPasses.map((cp) => (
                    <div
                      key={cp.passCode}
                      className="flex justify-between py-2.5 text-sm"
                    >
                      <span className="font-mono font-medium">
                        {cp.passCode}
                      </span>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs capitalize">
                          {cp.status}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {formatDateTime(cp.allocatedAt)}
                        </span>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {!tableInfo && carPasses.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-8">
                No table or car pass assigned
              </p>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}
