import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Store,
  Crown,
  CreditCard,
  Users2,
  Car,
  UsersRound,
  ArrowLeftRight,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  minRole?: "staff" | "admin" | "superadmin";
};

export type NavSection = {
  title: string;
  items: NavItem[];
};

export const navSections: NavSection[] = [
  {
    title: "Dashboard",
    items: [{ label: "Dashboard", href: "/dashboard", icon: LayoutDashboard }],
  },
  {
    title: "Orders",
    items: [
      { label: "Orders", href: "/orders", icon: ShoppingBag },
      { label: "Payments", href: "/payments", icon: CreditCard },
      { label: "Transactions", href: "/transactions", icon: ArrowLeftRight },
      { label: "Waitlist", href: "/waitlist", icon: Users2 },
    ],
  },
  {
    title: "Inventory",
    items: [
      { label: "Products", href: "/products", icon: Package, minRole: "admin" },
      { label: "Shops", href: "/shops", icon: Store, minRole: "admin" },
      { label: "VIP Tables", href: "/vip", icon: Crown },
      { label: "Car Passes", href: "/car-passes", icon: Car },
    ],
  },
  {
    title: "System Configuration",
    items: [
      {
        label: "Users",
        href: "/users",
        icon: UsersRound,
        minRole: "superadmin",
      },
    ],
  },
];

// Flat list for backward compatibility
export const navItems: NavItem[] = navSections.flatMap((s) => s.items);
