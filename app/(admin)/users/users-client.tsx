"use client";

import { useState, Fragment } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Plus, UserX, UserCheck, ShieldCheck } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getInitials, formatDate } from "@/lib/utils";

type UserRow = {
  id: string;
  name: string;
  email: string;
  role: string;
  banned: boolean;
  banReason: string | null;
  createdAt: Date | null;
};

const ROLE_BADGE: Record<string, "default" | "secondary" | "destructive"> = {
  superadmin: "destructive",
  admin: "default",
  staff: "secondary",
};

export function UsersClient({ initialData }: { initialData: UserRow[] }) {
  const [users, setUsers] = useState(initialData);
  const [createModal, setCreateModal] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "staff" });
  const [creating, setCreating] = useState(false);
  const [updatingRole, setUpdatingRole] = useState<string | null>(null);

  async function createUser() {
    setCreating(true);
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setCreating(false);
    if (res.ok) {
      toast.success("User created");
      setCreateModal(false);
      setForm({ name: "", email: "", password: "", role: "staff" });
      const newUser = await res.json();
      setUsers((prev) => [{ ...form, id: newUser.id, banned: false, banReason: null, createdAt: new Date() }, ...prev]);
    } else {
      const err = await res.json();
      toast.error(err.error?.fieldErrors?.email?.[0] ?? "Failed to create user");
    }
  }

  async function updateRole(id: string, role: string) {
    setUpdatingRole(id);
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    setUpdatingRole(null);
    if (res.ok) {
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role } : u)));
      toast.success("Role updated");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" onClick={() => setCreateModal(true)}>
          <Plus className="mr-2 h-4 w-4" /> Add User
        </Button>
      </div>

      <div className="rounded-lg border border-border overflow-hidden">
        {users.map((u, i) => (
          <Fragment key={u.id}>
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className="flex items-center justify-between px-4 py-3.5 border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Avatar className="h-9 w-9">
                <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                  {getInitials(u.name)}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium">{u.name}</p>
                  {u.banned && <Badge variant="destructive" className="text-xs">Banned</Badge>}
                </div>
                <p className="text-xs text-muted-foreground">{u.email} · {formatDate(u.createdAt)}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Badge variant={ROLE_BADGE[u.role] ?? "secondary"} className="text-xs capitalize">
                {u.role}
              </Badge>

              <Select
                value={u.role}
                onValueChange={(r) => updateRole(u.id, r)}
                disabled={updatingRole === u.id}
              >
                <SelectTrigger className="h-7 w-[120px] text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="superadmin">superadmin</SelectItem>
                  <SelectItem value="admin">admin</SelectItem>
                  <SelectItem value="staff">staff</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </motion.div>
          </Fragment>
        ))}

        {users.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-12">No users yet</p>
        )}
      </div>

      <Dialog open={createModal} onOpenChange={setCreateModal}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Create Admin User</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            {[
              { label: "Full Name", key: "name", type: "text", placeholder: "Jane Doe" },
              { label: "Email", key: "email", type: "email", placeholder: "jane@example.com" },
              { label: "Password", key: "password", type: "password", placeholder: "min. 8 characters" },
            ].map(({ label, key, type, placeholder }) => (
              <div key={key}>
                <Label className="mb-1.5 block">{label}</Label>
                <Input
                  type={type}
                  placeholder={placeholder}
                  value={(form as Record<string, string>)[key]}
                  onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                />
              </div>
            ))}
            <div>
              <Label className="mb-1.5 block">Role</Label>
              <Select value={form.role} onValueChange={(r) => setForm((f) => ({ ...f, role: r }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="superadmin">superadmin</SelectItem>
                  <SelectItem value="admin">admin</SelectItem>
                  <SelectItem value="staff">staff</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button
              className="w-full"
              onClick={createUser}
              disabled={creating || !form.name || !form.email || !form.password}
            >
              {creating ? "Creating…" : "Create User"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
