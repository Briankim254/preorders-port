"use client";

import { useState, Fragment } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { slugify } from "@/lib/utils";

type Category = {
  id: number;
  section: "bar" | "merchandise" | "vip";
  name: string;
  slug: string;
  createdAt: Date | null;
};

const SECTION_COLORS: Record<string, "default" | "secondary" | "outline"> = {
  vip: "default",
  bar: "secondary",
  merchandise: "outline",
};

export function CategoriesClient({ initialData }: { initialData: Category[] }) {
  const [categories, setCategories] = useState(initialData);
  const [modal, setModal] = useState<"create" | null>(null);
  const [form, setForm] = useState({ name: "", slug: "", section: "vip" as const });
  const [saving, setSaving] = useState(false);

  function handleNameChange(name: string) {
    setForm((f) => ({ ...f, name, slug: slugify(name) }));
  }

  async function save() {
    setSaving(true);
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (res.ok) {
      const { id } = await res.json();
      setCategories((prev) => [
        ...prev,
        { ...form, id, createdAt: new Date() },
      ]);
      setModal(null);
      toast.success("Category created");
    } else {
      toast.error("Failed to create category");
    }
  }

  async function deleteCategory(id: number) {
    const res = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    if (res.ok) {
      setCategories((prev) => prev.filter((c) => c.id !== id));
      toast.success("Category deleted");
    } else {
      toast.error("Cannot delete — category may have products");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" onClick={() => setModal("create")}>
          <Plus className="mr-2 h-4 w-4" /> Add Category
        </Button>
      </div>

      <div className="rounded-lg border border-border overflow-hidden">
        {categories.map((cat, i) => (
          <Fragment key={cat.id}>
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className="flex items-center justify-between px-4 py-3.5 border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
          >
            <div>
              <p className="font-medium">{cat.name}</p>
              <p className="text-xs text-muted-foreground font-mono">{cat.slug}</p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant={SECTION_COLORS[cat.section]} className="text-xs capitalize">{cat.section}</Badge>
              <Button
                size="icon"
                variant="ghost"
                className="h-7 w-7 text-muted-foreground hover:text-destructive"
                onClick={() => deleteCategory(cat.id)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </motion.div>
          </Fragment>
        ))}
        {categories.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-10">No categories yet</p>
        )}
      </div>

      <Dialog open={modal === "create"} onOpenChange={(o) => !o && setModal(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>New Category</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div>
              <Label className="mb-1.5 block">Name</Label>
              <Input placeholder="e.g. Premium Spirits" value={form.name} onChange={(e) => handleNameChange(e.target.value)} />
            </div>
            <div>
              <Label className="mb-1.5 block">Slug</Label>
              <Input placeholder="premium-spirits" value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))} className="font-mono text-sm" />
            </div>
            <div>
              <Label className="mb-1.5 block">Section</Label>
              <Select value={form.section} onValueChange={(v) => setForm((f) => ({ ...f, section: v as "vip" }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="vip">VIP</SelectItem>
                  <SelectItem value="bar">Bar</SelectItem>
                  <SelectItem value="merchandise">Merchandise</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button className="w-full" onClick={save} disabled={saving || !form.name || !form.slug}>
              {saving ? "Creating…" : "Create"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
