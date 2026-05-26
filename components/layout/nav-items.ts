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
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  minRole?: "staff" | "admin" | "superadmin";
};

export const navItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Orders", href: "/orders", icon: ShoppingBag },
  { label: "Products", href: "/products", icon: Package, minRole: "admin" },
  { label: "Shops", href: "/shops", icon: Store, minRole: "admin" },
  { label: "VIP Tables", href: "/vip", icon: Crown },
  { label: "Payments", href: "/payments", icon: CreditCard },
  { label: "Waitlist", href: "/waitlist", icon: Users2 },
  { label: "Car Passes", href: "/car-passes", icon: Car },
  { label: "Users", href: "/users", icon: UsersRound, minRole: "superadmin" },
];
