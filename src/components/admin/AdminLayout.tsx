import { ReactNode, useEffect as useEffectBridge, useState as useStateBridge, useState } from "react";
import {
  LayoutDashboard,
  CreditCard,
  ShoppingCart,
  Package,
  Menu,
  LogOut,
  Users,
  Gamepad2,
  Bell,
  ImageIcon,
  RefreshCw,
  Megaphone,
  Search,
  Activity,
  ChevronDown,
  PanelLeft,
} from "lucide-react";
import { AdminCommandBar, type AdminCommandItem } from "./AdminCommandBar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  CommandDialog as CmdDialog,
  CommandEmpty as CmdEmpty,
  CommandGroup as CmdGroup,
  CommandInput as CmdInput,
  CommandItem as CmdItem,
  CommandList as CmdList,
} from "@/components/ui/command";

interface AdminLayoutProps {
  children: ReactNode;
  activeSection: string;
  onSectionChange: (section: string) => void;
}

type MenuItem = { id: string; title: string; icon: any };
type MenuGroup = { id: string; title: string; icon: any; items: MenuItem[] };

const groups: MenuGroup[] = [
  {
    id: "dashboard",
    title: "Dashboard",
    icon: LayoutDashboard,
    items: [
      { id: "dashboard", title: "Dashboard", icon: LayoutDashboard },
    ],
  },
  {
    id: "store",
    title: "Store",
    icon: Package,
    items: [
      { id: "game-pricing", title: "Product Management", icon: Gamepad2 },
      { id: "products", title: "Products Hub", icon: Package },
      { id: "product-update", title: "Product Update", icon: RefreshCw },
      { id: "banners", title: "Banners", icon: ImageIcon },
    ],
  },
  {
    id: "orders",
    title: "Orders",
    icon: ShoppingCart,
    items: [
      { id: "orders", title: "Order Management", icon: ShoppingCart },
      { id: "ml-monitoring", title: "Mobile Legends (UG)", icon: Activity },
    ],
  },
  {
    id: "payments",
    title: "Payments & Credits",
    icon: CreditCard,
    items: [
      { id: "payments", title: "Payment Management", icon: CreditCard },
    ],
  },
  {
    id: "users",
    title: "Users",
    icon: Users,
    items: [
      { id: "users", title: "User Data", icon: Users },
    ],
  },
  {
    id: "comms",
    title: "Communications",
    icon: Megaphone,
    items: [
      { id: "notifications", title: "Notifications", icon: Bell },
      { id: "announcements", title: "Announcements", icon: Megaphone },
    ],
  },
];

const allItems: MenuItem[] = groups.flatMap((g) => g.items);

const bottomNavItems = [
  { id: "dashboard", title: "Home", icon: LayoutDashboard },
  { id: "orders", title: "Orders", icon: ShoppingCart },
  { id: "__search", title: "Search", icon: Search },
  { id: "payments", title: "Payments", icon: CreditCard },
  { id: "notifications", title: "Alerts", icon: Bell },
];

function findGroupOf(sectionId: string): string | undefined {
  return groups.find((g) => g.items.some((it) => it.id === sectionId))?.id;
}

const COLLAPSED_WIDTH = 68;
const MIN_WIDTH = 200;
const MAX_WIDTH = 380;
const DEFAULT_WIDTH = 250;

function AdminSidebarContent({
  activeSection,
  onSectionChange,
  isCollapsed = false,
}: {
  activeSection: string;
  onSectionChange: (section: string) => void;
  isCollapsed?: boolean;
}) {
  const { user, profile, logout } = useAuth();
  
  // Store section collapsible sub-toggle state
  const isStoreActive = groups.find((g) => g.id === "store")?.items.some((it) => it.id === activeSection) ?? false;
  const [storeOpen, setStoreOpen] = useState<boolean>(true);

  useEffectBridge(() => {
    if (isStoreActive) {
      setStoreOpen(true);
    }
  }, [isStoreActive]);

  return (
    <div className="flex flex-col h-full bg-[#060b14] text-white select-none">
      {/* Sidebar Header Logo */}
      <div className={`p-4 border-b border-slate-800/40 flex items-center ${isCollapsed ? "justify-center" : "gap-3"}`}>
        <div className="w-10 h-10 shrink-0 rounded-xl bg-gradient-to-br from-slate-700 to-slate-900 border border-slate-700/50 flex items-center justify-center shadow-lg shadow-black/40">
          <LayoutDashboard className="h-5 w-5 text-white" />
        </div>
        {!isCollapsed && (
          <div className="min-w-0 flex-1 overflow-hidden transition-opacity duration-200">
            <h2 className="font-bold text-base text-foreground truncate">Admin Panel</h2>
            <p className="text-xs text-muted-foreground truncate">Gaming Store</p>
          </div>
        )}
      </div>

      {/* Navigation Content Area */}
      <div className="flex-1 py-3 overflow-y-auto overflow-x-hidden">
        {isCollapsed ? (
          /* COLLAPSED ICON STRIP WITH FLOATING TOOLTIPS */
          <TooltipProvider delayDuration={50}>
            <div className="px-2 space-y-2 flex flex-col items-center">
              {allItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <Tooltip key={item.id}>
                    <TooltipTrigger asChild>
                      <button
                        onClick={() => onSectionChange(item.id)}
                        aria-label={item.title}
                        className={`w-11 h-11 flex items-center justify-center rounded-xl transition-all duration-150 cursor-pointer ${
                          isActive
                            ? "bg-primary text-primary-foreground shadow-md shadow-primary/30"
                            : "text-slate-400 hover:text-white hover:bg-slate-900/60"
                        }`}
                      >
                        <item.icon className="h-5 w-5 shrink-0" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent
                      side="right"
                      sideOffset={12}
                      className="bg-[#121624] text-white border border-slate-800 text-xs font-semibold px-2.5 py-1.5 shadow-2xl z-50 rounded-lg whitespace-nowrap"
                    >
                      {item.title}
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </div>
          </TooltipProvider>
        ) : (
          /* EXPANDED FULL NAVIGATION */
          <div className="px-3 space-y-1">
            {groups.map((group) => {
              // ONLY Store section has a sub toggle
              if (group.id === "store") {
                return (
                  <div key={group.id} className="pt-0.5">
                    <Collapsible
                      open={storeOpen}
                      onOpenChange={setStoreOpen}
                    >
                      <CollapsibleTrigger
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150 text-left select-none cursor-pointer ${
                          isStoreActive
                            ? "text-foreground font-semibold bg-slate-900/50"
                            : "text-muted-foreground hover:bg-slate-900/40 hover:text-foreground"
                        }`}
                      >
                        <span className="w-4 h-4 shrink-0 flex items-center justify-center">
                          <group.icon className="h-4 w-4" />
                        </span>
                        <span className="flex-1 text-left truncate">{group.title}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 ${
                            storeOpen ? "rotate-180" : ""
                          }`}
                        />
                      </CollapsibleTrigger>
                      <CollapsibleContent className="space-y-0.5 mt-0.5 mb-1">
                        {group.items.map((item) => {
                          const isActive = activeSection === item.id;
                          return (
                            <button
                              key={item.id}
                              onClick={() => onSectionChange(item.id)}
                              className={`w-full flex items-center gap-3 pl-8 pr-3 py-2 rounded-lg text-sm transition-all duration-150 text-left cursor-pointer ${
                                isActive
                                  ? "bg-primary text-primary-foreground shadow-sm shadow-primary/30 font-medium"
                                  : "text-muted-foreground hover:bg-slate-900/50 hover:text-foreground"
                              }`}
                            >
                              <span className="w-4 h-4 shrink-0 flex items-center justify-center">
                                <item.icon className="h-4 w-4" />
                              </span>
                              <span className="truncate flex-1">{item.title}</span>
                            </button>
                          );
                        })}
                      </CollapsibleContent>
                    </Collapsible>
                  </div>
                );
              }

              // All other sections: Direct single options with NO sub toggle
              return (
                <div key={group.id} className="space-y-0.5">
                  {group.items.map((item) => {
                    const isActive = activeSection === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => onSectionChange(item.id)}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-150 text-left cursor-pointer ${
                          isActive
                            ? "bg-primary text-primary-foreground shadow-sm shadow-primary/30 font-medium"
                            : "text-muted-foreground hover:bg-slate-900/50 hover:text-foreground"
                        }`}
                      >
                        <span className="w-4 h-4 shrink-0 flex items-center justify-center">
                          <item.icon className="h-4 w-4" />
                        </span>
                        <span className="truncate flex-1">{item.title}</span>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* User Footer Profile & Logout */}
      <div className="mt-auto p-3 border-t border-slate-800/40 bg-[#060b14]">
        {isCollapsed ? (
          <TooltipProvider delayDuration={50}>
            <div className="flex flex-col items-center gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="cursor-pointer">
                    <Avatar className="h-9 w-9 border border-white/20">
                      <AvatarImage src={profile?.avatar_url || undefined} />
                      <AvatarFallback className="bg-white/10 text-white text-xs">
                        {profile?.username?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || "A"}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                </TooltipTrigger>
                <TooltipContent side="right" sideOffset={12} className="bg-[#0b101c] text-white border border-slate-800/60 text-xs font-medium p-2 shadow-2xl z-50 rounded-lg">
                  <p className="font-bold text-white">{profile?.username || user?.email?.split("@")[0]}</p>
                  <p className="text-[11px] text-slate-400">{user?.email}</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={logout}
                    aria-label="Logout"
                    className="w-10 h-10 flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right" sideOffset={12} className="bg-[#0b101c] text-rose-400 border border-slate-800/60 text-xs font-semibold px-2.5 py-1.5 shadow-2xl z-50 rounded-lg">
                  Logout
                </TooltipContent>
              </Tooltip>
            </div>
          </TooltipProvider>
        ) : (
          <div>
            <div className="flex items-center gap-3 mb-3">
              <Avatar className="h-9 w-9 shrink-0 border border-white/20">
                <AvatarImage src={profile?.avatar_url || undefined} />
                <AvatarFallback className="bg-white/10 text-white text-xs">
                  {profile?.username?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || "A"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {profile?.username || user?.email?.split("@")[0]}
                </p>
                <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={logout} className="w-full text-xs border-slate-800/60 hover:bg-slate-800/50">
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function MobileBottomNav({
  activeSection,
  onSectionChange,
  onOpenSearch,
}: {
  activeSection: string;
  onSectionChange: (section: string) => void;
  onOpenSearch: () => void;
}) {
  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#060b14]/95 backdrop-blur-lg border-t border-slate-800/40 safe-area-bottom">
      <div className="flex items-center justify-around h-16 px-1">
        {bottomNavItems.map((item) => {
          const isSearch = item.id === "__search";
          const isActive = !isSearch && activeSection === item.id;
          if (isSearch) {
            return (
              <button
                key={item.id}
                onClick={onOpenSearch}
                className="flex flex-col items-center justify-center -mt-6 h-14 w-14 rounded-full bg-gradient-to-br from-slate-700 to-slate-900 text-white shadow-lg shadow-black/40 active:scale-95 transition-transform border border-slate-700/60"
                aria-label="AI search"
              >
                <item.icon className="h-6 w-6" />
              </button>
            );
          }
          return (
            <button
              key={item.id}
              onClick={() => onSectionChange(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 flex-1 h-full min-h-[44px] transition-colors ${
                isActive ? "text-white" : "text-muted-foreground"
              }`}
            >
              <item.icon className="h-5 w-5" />
              <span className="text-[10px] font-medium">{item.title}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export function AdminLayout({ children, activeSection, onSectionChange }: AdminLayoutProps) {
  // Collapsed state persisted in localStorage
  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("admin_sidebar_collapsed") === "true";
  });

  // Adjustable width persisted in localStorage (min: 200px, max: 380px)
  const [sidebarWidth, setSidebarWidth] = useState<number>(() => {
    if (typeof window === "undefined") return DEFAULT_WIDTH;
    const saved = localStorage.getItem("admin_sidebar_width");
    if (!saved) return DEFAULT_WIDTH;
    const parsed = parseInt(saved, 10);
    return isNaN(parsed) ? DEFAULT_WIDTH : Math.min(Math.max(parsed, MIN_WIDTH), MAX_WIDTH);
  });

  // State while dragging resize handle
  const [isResizing, setIsResizing] = useState(false);

  // Toggle collapse state
  const toggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("admin_sidebar_collapsed", String(next));
      } catch {}
      return next;
    });
  };

  // Drag-to-resize slider handler
  const startResizing = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";

    const onMouseMove = (moveEvent: MouseEvent) => {
      const clientX = moveEvent.clientX;
      if (clientX < 130) {
        setIsCollapsed(true);
      } else {
        setIsCollapsed(false);
        const clampedWidth = Math.min(Math.max(clientX, MIN_WIDTH), MAX_WIDTH);
        setSidebarWidth(clampedWidth);
      }
    };

    const onMouseUp = (upEvent: MouseEvent) => {
      setIsResizing(false);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);

      const clientX = upEvent.clientX;
      if (clientX >= 130) {
        const finalWidth = Math.min(Math.max(clientX, MIN_WIDTH), MAX_WIDTH);
        try {
          localStorage.setItem("admin_sidebar_width", String(finalWidth));
        } catch {}
      }
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  };

  const commandItems: AdminCommandItem[] = allItems.map((m) => ({
    id: m.id,
    title: m.title,
    group: findGroupOf(m.id) ? groups.find((g) => g.id === findGroupOf(m.id))!.title : "Navigation",
  }));
  const openSearch = () => window.dispatchEvent(new CustomEvent("admin:open-search"));
  const activeTitle = allItems.find((i) => i.id === activeSection)?.title || "Dashboard";

  return (
    <div className="admin-panel-theme min-h-screen flex w-full bg-[#060b14] text-white">
      {/* Desktop Adjustable Slider Sidebar */}
      <aside
        style={{
          width: isCollapsed ? COLLAPSED_WIDTH : sidebarWidth,
          transition: isResizing ? "none" : "width 220ms cubic-bezier(0.4, 0, 0.2, 1)",
        }}
        className="relative hidden lg:flex flex-col h-screen sticky top-0 shrink-0 border-r border-slate-800/40 bg-[#060b14] z-20 select-none overflow-hidden"
      >
        <AdminSidebarContent
          activeSection={activeSection}
          onSectionChange={onSectionChange}
          isCollapsed={isCollapsed}
        />

        {/* Drag-to-Resize Right Edge Handle */}
        {!isCollapsed && (
          <div
            onMouseDown={startResizing}
            className="absolute top-0 right-0 w-2.5 h-full cursor-col-resize hover:bg-white/10 transition-colors z-30 group flex items-center justify-center"
            title="Drag to adjust sidebar width"
          >
            <div className="w-0.5 h-8 bg-slate-700/60 rounded-full group-hover:bg-white transition-colors" />
          </div>
        )}
      </aside>

      {/* Main Content Area: smoothly reflows according to sidebar width */}
      <div className="flex-1 flex flex-col min-w-0 transition-all duration-200 bg-[#060b14]">
        <header className="h-14 lg:h-16 border-b border-slate-800/40 bg-[#060b14]/95 backdrop-blur-xl flex items-center gap-2 px-3 lg:px-6 sticky top-0 z-10 shadow-sm">
          {/* Mobile Sheet Trigger */}
          <Sheet>
            <SheetTrigger asChild className="lg:hidden">
              <Button variant="ghost" size="icon" className="h-10 w-10">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0 bg-[#060b14] border-slate-800/50">
              <AdminSidebarContent
                activeSection={activeSection}
                onSectionChange={onSectionChange}
                isCollapsed={false}
              />
            </SheetContent>
          </Sheet>

          {/* Desktop Sidebar Slider Toggle Button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleCollapse}
            className="hidden lg:flex mr-2 h-9 w-9 text-slate-400 hover:text-white hover:bg-slate-900/60 rounded-lg transition-transform duration-200"
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <PanelLeft className={`h-5 w-5 transition-transform duration-300 ${isCollapsed ? "rotate-180 text-white" : ""}`} />
          </Button>

          <div className="flex-1 min-w-0">
            <h1 className="text-base lg:text-xl font-bold text-foreground truncate">
              {activeTitle}
            </h1>
            <p className="text-xs text-muted-foreground hidden sm:block">
              Manage your gaming store operations
            </p>
          </div>

          <AdminCommandBar items={commandItems} onSelect={onSectionChange} />
        </header>

        <main className="flex-1 p-3 lg:p-6 overflow-auto pb-24 lg:pb-6 bg-[#060b14]">{children}</main>
      </div>

      <MobileBottomNav
        activeSection={activeSection}
        onSectionChange={onSectionChange}
        onOpenSearch={openSearch}
      />

      <MobileSearchHost items={commandItems} onSelect={onSectionChange} />
    </div>
  );
}

function MobileSearchHost({
  items,
  onSelect,
}: {
  items: AdminCommandItem[];
  onSelect: (id: string) => void;
}) {
  return (
    <div className="lg:hidden">
      <AdminCommandBarBridge items={items} onSelect={onSelect} />
    </div>
  );
}

function AdminCommandBarBridge({
  items,
  onSelect,
}: {
  items: AdminCommandItem[];
  onSelect: (id: string) => void;
}) {
  const [open, setOpen] = useStateBridge(false);
  useEffectBridge(() => {
    const h = () => setOpen(true);
    window.addEventListener("admin:open-search", h);
    return () => window.removeEventListener("admin:open-search", h);
  }, []);
  return (
    <CmdDialog open={open} onOpenChange={setOpen}>
      <CmdInput placeholder="Jump to a section…" />
      <CmdList>
        <CmdEmpty>No matches.</CmdEmpty>
        <CmdGroup heading="Navigation">
          {items.map((it) => (
            <CmdItem
              key={it.id}
              value={it.title}
              onSelect={() => {
                setOpen(false);
                onSelect(it.id);
              }}
            >
              {it.title}
            </CmdItem>
          ))}
        </CmdGroup>
      </CmdList>
    </CmdDialog>
  );
}
