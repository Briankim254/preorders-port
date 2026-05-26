"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { Plus, Trash2, GripVertical, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { slugify } from "@/lib/utils";

type Category = { id: number; name: string; slug: string; section: "vip" | "bar" | "merchandise" };
type Shop = { id: number; name: string; slug: string };

const schema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  price: z.number().positive(),
  discountPrice: z.number().positive().optional().nullable(),
  stock: z.number().int().min(0),
  categoryId: z.number().int().positive(),
  shop: z.string().optional().nullable(),
  isActive: z.boolean(),
  vipDetails: z
    .object({
      description: z.string().optional(),
      seats: z.number().int().positive(),
      initialStock: z.number().int().positive(),
      badge: z.object({ big: z.string(), line1: z.string(), line2: z.string() }),
    })
    .optional(),
  inclusions: z
    .array(z.object({ label: z.string().min(1), value: z.string().min(1), sortOrder: z.number().int() }))
    .optional(),
});

type FormValues = z.infer<typeof schema>;

export function ProductForm({
  categories,
  shops,
  defaultValues,
  productId,
}: {
  categories: Category[];
  shops: Shop[];
  defaultValues?: Partial<FormValues>;
  productId?: number;
}) {
  const router = useRouter();
  const isEdit = !!productId;

  const { register, handleSubmit, watch, setValue, control, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      isActive: true,
      stock: 0,
      ...defaultValues,
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "inclusions" });
  const selectedCategoryId = watch("categoryId");
  const selectedCategory = categories.find((c) => c.id === selectedCategoryId);
  const isVip = selectedCategory?.section === "vip";

  function handleNameChange(e: React.ChangeEvent<HTMLInputElement>) {
    setValue("name", e.target.value);
    if (!isEdit) setValue("slug", slugify(e.target.value));
  }

  async function onSubmit(values: FormValues) {
    const url = isEdit ? `/api/admin/products/${productId}` : "/api/admin/products";
    const method = isEdit ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (res.ok) {
      toast.success(isEdit ? "Product updated" : "Product created");
      router.push("/products");
    } else {
      toast.error("Failed to save product");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Basic Info</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="mb-1.5 block">Name</Label>
              <Input placeholder="The Toast" {...register("name")} onChange={handleNameChange} />
              {errors.name && <p className="text-xs text-destructive mt-1">{errors.name.message}</p>}
            </div>
            <div>
              <Label className="mb-1.5 block">Slug</Label>
              <Input placeholder="toast" className="font-mono text-sm" {...register("slug")} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="mb-1.5 block">Price (KES)</Label>
              <Input
                type="number"
                placeholder="60000"
                {...register("price", { valueAsNumber: true })}
              />
              {errors.price && <p className="text-xs text-destructive mt-1">{errors.price.message}</p>}
            </div>
            <div>
              <Label className="mb-1.5 block">Discount Price</Label>
              <Input
                type="number"
                placeholder="optional"
                {...register("discountPrice", { valueAsNumber: true })}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label className="mb-1.5 block">Stock</Label>
              <Input type="number" {...register("stock", { valueAsNumber: true })} />
            </div>
            <div>
              <Label className="mb-1.5 block">Category</Label>
              <Select
                value={selectedCategoryId?.toString()}
                onValueChange={(v) => setValue("categoryId", parseInt(v))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select…" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-1.5 block">Shop</Label>
              <Select
                value={watch("shop") ?? ""}
                onValueChange={(v) => setValue("shop", v || null)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select…" />
                </SelectTrigger>
                <SelectContent>
                  {shops.map((s) => (
                    <SelectItem key={s.id} value={s.slug}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Switch
              checked={watch("isActive")}
              onCheckedChange={(v) => setValue("isActive", v)}
            />
            <Label>Active</Label>
          </div>
        </CardContent>
      </Card>

      <AnimatePresence>
        {isVip && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="text-base">VIP Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="mb-1.5 block">Description</Label>
                  <Textarea placeholder="A table for four · The opening pour." {...register("vipDetails.description")} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="mb-1.5 block">Seats</Label>
                    <Input type="number" {...register("vipDetails.seats", { valueAsNumber: true })} />
                  </div>
                  <div>
                    <Label className="mb-1.5 block">Initial Stock</Label>
                    <Input type="number" {...register("vipDetails.initialStock", { valueAsNumber: true })} />
                  </div>
                </div>
                <div>
                  <Label className="mb-1.5 block">Badge</Label>
                  <div className="grid grid-cols-3 gap-3">
                    <Input placeholder="FLOOR" {...register("vipDetails.badge.big")} />
                    <Input placeholder="OPEN" {...register("vipDetails.badge.line1")} />
                    <Input placeholder="BY BOOKING" {...register("vipDetails.badge.line2")} />
                  </div>
                </div>

                <Separator />
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <Label>Inclusions</Label>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => append({ label: "", value: "", sortOrder: fields.length })}
                    >
                      <Plus className="mr-1.5 h-3.5 w-3.5" /> Add
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {fields.map((field, idx) => (
                      <div key={field.id} className="flex gap-2 items-center">
                        <GripVertical className="h-4 w-4 text-muted-foreground shrink-0" />
                        <Input placeholder="Label" className="w-32" {...register(`inclusions.${idx}.label`)} />
                        <Input placeholder="Value" className="flex-1" {...register(`inclusions.${idx}.value`)} />
                        <Button type="button" size="icon" variant="ghost" className="h-8 w-8 shrink-0" onClick={() => remove(idx)}>
                          <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex gap-3">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving…</> : isEdit ? "Save Changes" : "Create Product"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
