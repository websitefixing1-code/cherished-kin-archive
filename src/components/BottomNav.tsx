import { Link, useLocation } from "@/lib/router-compat";
import { Home, Search, Heart, User, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { to: "/dashboard", label: "My Order", Icon: ShoppingBag },
  { to: "/products", label: "Search", Icon: Search },
  { to: "/", label: "Home", Icon: Home },
  { to: "/wishlist", label: "Favourite", Icon: Heart },
  { to: "/account", label: "Profile", Icon: User },
];

export const BottomNav = () => {
  const { pathname } = useLocation();

  if (pathname === "/login" || pathname === "/signup" || pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-40 pb-[env(safe-area-inset-bottom)]"
      aria-label="Primary"
    >
      <div className="mx-3 mb-3 rounded-2xl border border-primary/15 bg-[hsl(var(--surface-outer-from))]/95 backdrop-blur-xl shadow-[0_-8px_28px_-18px_hsl(224_71%_2%/0.9)]">
        <ul className="grid grid-cols-5">
          {items.map(({ to, label, Icon }) => {
            const active = to === "/" ? pathname === "/" : pathname.startsWith(to);
            return (
              <li key={label} className="relative">
                <Link
                  to={to}
                  className={cn(
                    "flex flex-col items-center gap-1 py-2.5 text-[11px] transition-colors",
                    active ? "text-primary" : "text-muted-foreground"
                  )}
                >
                  {active && (
                    <span className="absolute top-0 left-1/2 -translate-x-1/2 h-0.5 w-8 rounded-full bg-primary" />
                  )}
                  <Icon
                    className="h-[22px] w-[22px]"
                    strokeWidth={active ? 2.2 : 1.8}
                    fill={active && (label === "Home") ? "currentColor" : "none"}
                  />
                  <span className={active ? "font-semibold" : ""}>{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
};
