"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Search, Download, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";
import { DataTable, Column } from "@/components/tables/data-table";
import { formatDate, maskPhone } from "@/lib/utils";

type Entry = {
  id: number;
  userName: string | null;
  userEmail: string | null;
  userPhone: string | null;
  allowSms: number | null;
  allowEmail: number | null;
  createdAt: Date | null;
};

export function WaitlistClient({
  total: initialTotal,
  cap,
}: {
  total: number;
  cap: number;
}) {
  const [data, setData] = useState<Entry[]>([]);
  const [meta, setMeta] = useState({
    page: 1,
    pages: 1,
    total: initialTotal,
    limit: 20,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const sp = new URLSearchParams({ page: String(page) });
    if (search) sp.set("search", search);
    const res = await fetch(`/api/admin/waitlist?${sp}`);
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

  async function deleteEntry(id: number) {
    const res = await fetch(`/api/admin/waitlist/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Entry removed");
      fetchData();
    }
  }

  const columns: Column<Entry>[] = [
    {
      key: "name",
      header: "Name",
      cell: (r) => <p className="text-sm font-medium">{r.userName ?? "—"}</p>,
    },
    {
      key: "email",
      header: "Email",
      cell: (r) => (
        <span className="text-sm text-muted-foreground">
          {r.userEmail ?? "—"}
        </span>
      ),
    },
    {
      key: "phone",
      header: "Phone",
      cell: (r) => <span className="text-sm">{maskPhone(r.userPhone)}</span>,
    },
    {
      key: "comms",
      header: "Opt-in",
      cell: (r) => (
        <div className="flex gap-1">
          {r.allowEmail ? (
            <Badge variant="default" className="text-xs">
              Email
            </Badge>
          ) : null}
          {r.allowSms ? (
            <Badge variant="secondary" className="text-xs">
              SMS
            </Badge>
          ) : null}
        </div>
      ),
    },
    {
      key: "date",
      header: "Signed up",
      cell: (r) => (
        <span className="text-xs text-muted-foreground">
          {formatDate(r.createdAt)}
        </span>
      ),
    },
    {
      key: "actions",
      header: "",
      cell: (r) => (
        <Button
          size="icon"
          variant="ghost"
          className="h-7 w-7 text-muted-foreground hover:text-destructive"
          onClick={(e) => {
            e.stopPropagation();
            deleteEntry(r.id);
          }}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <motion.div
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card>
          <CardContent className="p-5 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-medium">Waitlist capacity</span>
              <span className="text-muted-foreground">
                {meta.total}/{cap}
              </span>
            </div>
            <Progress value={(meta.total / cap) * 100} className="h-2" />
          </CardContent>
        </Card>
      </motion.div>

      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search name, email, phone…"
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => window.open("/api/admin/waitlist/export", "_blank")}
          className="ml-auto"
        >
          <Download className="mr-2 h-4 w-4" /> Export CSV
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={data}
        meta={meta}
        loading={loading}
        onPageChange={setPage}
        emptyMessage="Waitlist is empty"
      />
    </div>
  );
}
