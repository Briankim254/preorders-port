"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { navSections } from "./nav-items";
import Logo from "@/assets/bw_logo.webp";

type Role = "superadmin" | "admin" | "staff";
const roleRank: Record<Role, number> = { staff: 0, admin: 1, superadmin: 2 };

type SidebarProps = {
  role: Role;
  mobileOpen?: boolean;
  onMobileClose?: () => void;
};

function NavLinks({ role, onClose }: { role: Role; onClose?: () => void }) {
  const pathname = usePathname();
  let animIndex = 0;

  return (
    <nav className="flex flex-col gap-1 px-3">
      {navSections.map((section) => {
        const visibleItems = section.items.filter((item) => {
          if (!item.minRole) return true;
          return roleRank[role] >= roleRank[item.minRole];
        });
        if (visibleItems.length === 0) return null;

        return (
          <div key={section.title} className="mb-2">
            <p className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
              {section.title}
            </p>
            {visibleItems.map((item) => {
              const idx = animIndex++;
              const active =
                pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04, duration: 0.2 }}
                >
                  <Link
                    href={item.href}
                    onClick={onClose}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      active
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                    )}
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </Link>
                </motion.div>
              );
            })}
          </div>
        );
      })}
    </nav>
  );
}

function SidebarLogo() {
  return (
    <div className="flex h-16 items-center px-5 border-b border-border/50">
      <Image
        src={Logo}
        alt="Blankets & Wine"
        width={140}
        height={40}
        className="h-9 w-auto object-contain"
        priority
      />
    </div>
  );
}

export function Sidebar({ role }: Pick<SidebarProps, "role">) {
  return (
    <aside className="hidden lg:flex flex-col w-60 shrink-0 border-r border-border bg-card h-svh sticky top-0">
      <SidebarLogo />
      <div className="flex-1 overflow-y-auto py-4">
        <NavLinks role={role} />
      </div>
    </aside>
  );
}

export function MobileSidebar({
  role,
  mobileOpen,
  onMobileClose,
}: SidebarProps) {
  return (
    <AnimatePresence>
      {mobileOpen && (
        <>
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            onClick={onMobileClose}
          />
          <motion.aside
            key="drawer"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
            className="fixed inset-y-0 left-0 z-50 flex flex-col w-72 bg-card border-r border-border lg:hidden"
          >
            <div className="flex h-16 items-center justify-between px-6 border-b border-border/50">
              <SidebarLogo />
              <button
                onClick={onMobileClose}
                className="p-1 rounded-md hover:bg-accent transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-4">
              <NavLinks role={role} onClose={onMobileClose} />
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
