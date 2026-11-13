import { useState, useEffect, useRef, useMemo } from "react";
import { Link, useNavigate } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import {
  Search,
  Home,
  Wallet,
  ChevronDown,
  X,
  Menu,
  Plus,
  User,
  LayoutDashboard,
  Gift,
  Heart,
  LogOut,
  Bell,
} from "lucide-react";
import { usePWAInstall } from "@/hooks/usePWAInstall";
import { toast } from "sonner";
import downloadIcon from "@/assets/download-icon-new.png";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { TopUpModal } from "./topup/TopUpModal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import { BrandLockup } from "@/components/BrandLockup";
import { NotificationBell } from "./NotificationBell";
import { APPROVED_PRODUCTS, type ApprovedProduct } from "@/config/products";

export const Header = () => {
  const { isAuthenticated, profile, user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [topUpModalOpen, setTopUpModalOpen] = useState(false);
  const [balance, setBalance] = useState(profile?.balance || 0);
  const { isInstallable, promptInstall, isIOS, isInstalled, isLoading } = usePWAInstall();
  const [showIOSModal, setShowIOSModal] = useState(false);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Real-time balance updates
  useEffect(() => {
    if (!user?.id) {
      setBalance(0);
      return;
    }

    if (profile?.balance !== undefined) {
      setBalance(profile.balance);
    }

    const channel = supabase
      .channel(`header-balance-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "profiles",
          filter: `id=eq.${user.id}`,
        },
        (payload) => {
          if (payload.new && typeof payload.new.balance === "number") {
            setBalance(payload.new.balance);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, profile?.balance]);

  // Filter games based on search query
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return APPROVED_PRODUCTS.filter((product) => {
      const matchName = product.name.toLowerCase().includes(q);
      const matchAliases = product.aliases.some((alias) =>
        alias.toLowerCase().includes(q)
      );
      return matchName || matchAliases;
    });
  }, [searchQuery]);

  // Handle outside click to close search dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectProduct = (product: ApprovedProduct) => {
    setSearchQuery("");
    setSearchOpen(false);
    navigate(product.route);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      if (filteredProducts.length > 0) {
        handleSelectProduct(filteredProducts[0]);
      } else {
        navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
        setSearchOpen(false);
      }
    } else if (e.key === "Escape") {
      setSearchOpen(false);
    }
  };

  const handleInstallClick = async () => {
    if (isInstalled) {
      toast.success("App is already installed! 📱", {
        description: "Check your home screen for BABA GAMING",
      });
      setMobileMenuOpen(false);
      return;
    }

    if (isIOS) {
      setShowIOSModal(true);
      return;
    }

    if (isInstallable) {
      const result = await promptInstall();
      if (result === "accepted") {
        toast.success("Installing BABA GAMING! 🎉", {
          description: "App will appear on your home screen",
        });
        setMobileMenuOpen(false);
      } else if (result === "dismissed") {
        toast.info("Installation cancelled");
      }
    }
  };

  const showDownloadOption = isIOS || isInstallable || isInstalled;

  const displayName =
    profile?.username ||
    user?.user_metadata?.full_name ||
    user?.email?.split("@")[0] ||
    "User";

  const userInitial = displayName.charAt(0).toUpperCase() || "B";

  const handleWalletClick = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    setTopUpModalOpen(true);
  };

  return (
    <header className="sticky top-0 z-50 bg-[#030712]/95 backdrop-blur-xl border-b border-primary/20 text-white shadow-[0_4px_25px_rgba(0,0,0,0.7)] relative after:content-[''] after:absolute after:inset-x-0 after:-bottom-px after:h-px after:bg-gradient-to-r after:from-transparent after:via-primary/50 after:to-transparent">
      <div className="container mx-auto px-3 sm:px-4">
        <div className="flex h-12 sm:h-13 items-center justify-between gap-2 lg:gap-4">
          {/* Left: Brand Logo & Wordmark */}
          <Link
            to="/"
            className="flex shrink-0 items-center py-1"
            aria-label="Baba Gaming Home"
          >
            <BrandLockup wordmarkClassName="header-wordmark" />
          </Link>

          {/* Center: Search games... (Desktop & Tablet) in Baba Gaming Navy + Cyan Theme */}
          <div
            ref={searchContainerRef}
            className="relative hidden sm:block flex-1 max-w-xs md:max-w-sm lg:max-w-md"
          >
            <div className="relative flex items-center">
              <Search className="absolute left-3 h-3.5 w-3.5 text-primary/70 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                onFocus={() => setSearchOpen(true)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search games..."
                className="w-full h-8.5 sm:h-9 pl-9 pr-8 bg-[#0c1322]/90 hover:bg-[#101b33] focus:bg-[#0c1322] border border-primary/20 focus:border-primary/60 focus:ring-1 focus:ring-primary/40 text-xs sm:text-sm text-white placeholder:text-slate-400 rounded-lg transition-all outline-none shadow-inner"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 text-slate-400 hover:text-white p-0.5 rounded-full"
                  aria-label="Clear search"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            {/* Search Dropdown Results */}
            {searchOpen && searchQuery.trim() && (
              <div className="absolute left-0 right-0 top-11 mt-1 bg-[#080f1f] border border-primary/30 rounded-xl shadow-[0_15px_40px_rgba(0,0,0,0.85),0_0_25px_rgba(38,247,253,0.18)] overflow-hidden z-50 animate-in fade-in duration-150">
                <div className="p-1 max-h-80 overflow-y-auto">
                  {filteredProducts.length > 0 ? (
                    filteredProducts.map((product) => (
                      <button
                        key={product.key}
                        onClick={() => handleSelectProduct(product)}
                        className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-primary/10 transition-colors text-left group"
                      >
                        <img
                          src={product.image}
                          alt={product.name}
                          className="h-8 w-8 rounded-lg object-cover border border-primary/25 shrink-0 group-hover:scale-105 transition-transform"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-white truncate group-hover:text-primary transition-colors">
                            {product.name}
                          </p>
                          <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
                            {product.group === "topup" ? "Game Top-Up" : "Subscription"}
                          </span>
                        </div>
                        <span className="text-xs text-primary font-semibold px-2 py-0.5 rounded bg-primary/10 border border-primary/30 shadow-[0_0_8px_rgba(38,247,253,0.2)]">
                          Instant
                        </span>
                      </button>
                    ))
                  ) : (
                    <div className="p-4 text-center text-sm text-slate-400">
                      No games found matching "{searchQuery}"
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Navigation Elements: Borderless, Compact & Properly Aligned */}
          <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2">
            {/* 1. Home Button (Desktop & Tablet only) - Borderless */}
            <Link
              to="/"
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-white/90 hover:text-white hover:bg-white/10 transition-colors group"
            >
              <Home className="h-4 w-4 text-white/80 group-hover:text-white transition-colors" />
              <span className="hidden xs:inline">Home</span>
            </Link>

            {/* 2. Wallet Balance - Dark White Wallet Icon + Green Rs Amount + Borderless */}
            <button
              onClick={handleWalletClick}
              className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg hover:bg-white/10 transition-colors group cursor-pointer"
              title="Wallet Balance — Click to Top Up"
            >
              <Wallet className="h-4 w-4 text-slate-200 group-hover:text-white transition-colors shrink-0" />
              <span className="font-bold text-emerald-400 whitespace-nowrap text-xs sm:text-sm">
                Rs {balance || 0}
              </span>
              <Plus className="h-3 w-3 text-emerald-400/80 group-hover:text-emerald-400 hidden sm:inline transition-colors" />
            </button>

            {/* 3. Notification Center - Blue Bell Icon + Borderless */}
            <NotificationBell
              buttonClassName="relative flex items-center justify-center h-8 w-8 sm:h-8.5 sm:w-8.5 hover:bg-white/10 rounded-lg text-blue-500 hover:text-blue-400 transition-colors cursor-pointer"
              iconClassName="h-4 w-4 sm:h-4.5 sm:w-4.5 text-blue-500 hover:text-blue-400"
            />

            {/* 4. Profile / Account Navigator - White and Black Avatar + Borderless */}
            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    className="flex items-center gap-1.5 sm:gap-2 hover:bg-white/10 rounded-lg p-1 sm:p-1.5 transition-colors cursor-pointer outline-none group"
                    aria-label="User menu"
                  >
                    {/* User Avatar Circle - White and Black */}
                    <div className="h-6.5 w-6.5 sm:h-7 sm:w-7 rounded-full bg-white text-black font-extrabold flex items-center justify-center text-xs shrink-0 shadow-sm">
                      {userInitial}
                    </div>

                    {/* Display Username */}
                    <span className="text-xs sm:text-sm font-semibold text-white max-w-[85px] sm:max-w-[120px] truncate hidden md:inline-block">
                      {displayName}
                    </span>

                    {/* Chevron Down */}
                    <ChevronDown className="h-3.5 w-3.5 text-white/70 group-hover:text-white transition-colors" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-56 bg-[#080f1f] border border-primary/30 text-white p-1.5 shadow-[0_15px_40px_rgba(0,0,0,0.85),0_0_25px_rgba(38,247,253,0.18)] rounded-xl z-50"
                >
                  <div className="px-3 py-2.5 border-b border-primary/20 mb-1">
                    <p className="text-sm font-bold text-white truncate">
                      {displayName}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {user?.email}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between bg-primary/10 border border-primary/25 px-2.5 py-1.5 rounded-lg shadow-sm">
                      <span className="text-xs text-slate-300 font-medium">Wallet Balance:</span>
                      <span className="text-xs font-bold text-emerald-400">
                        Rs {balance || 0}
                      </span>
                    </div>
                  </div>

                  <DropdownMenuItem asChild>
                    <Link
                      to="/account"
                      className="flex items-center gap-2.5 px-3 py-2 text-sm text-gray-200 hover:text-primary hover:bg-primary/10 rounded-lg cursor-pointer transition-colors group"
                    >
                      <User className="h-4 w-4 text-primary/70 group-hover:text-primary" />
                      <span>Account</span>
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuItem asChild>
                    <Link
                      to="/dashboard"
                      className="flex items-center gap-2.5 px-3 py-2 text-sm text-gray-200 hover:text-primary hover:bg-primary/10 rounded-lg cursor-pointer transition-colors group"
                    >
                      <LayoutDashboard className="h-4 w-4 text-primary/70 group-hover:text-primary" />
                      <span>Dashboard</span>
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    onClick={() => setTopUpModalOpen(true)}
                    className="flex items-center gap-2.5 px-3 py-2 text-sm text-gray-200 hover:text-primary hover:bg-primary/10 rounded-lg cursor-pointer transition-colors group"
                  >
                    <Wallet className="h-4 w-4 text-primary" />
                    <span>Wallet Top-Up</span>
                  </DropdownMenuItem>

                  <DropdownMenuItem asChild>
                    <Link
                      to="/refer-earn"
                      className="flex items-center gap-2.5 px-3 py-2 text-sm text-gray-200 hover:text-primary hover:bg-primary/10 rounded-lg cursor-pointer transition-colors group"
                    >
                      <Gift className="h-4 w-4 text-primary/70 group-hover:text-primary" />
                      <span>Refer & Earn</span>
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuItem asChild>
                    <Link
                      to="/wishlist"
                      className="flex items-center gap-2.5 px-3 py-2 text-sm text-gray-200 hover:text-primary hover:bg-primary/10 rounded-lg cursor-pointer transition-colors group"
                    >
                      <Heart className="h-4 w-4 text-primary/70 group-hover:text-primary" />
                      <span>Wishlist</span>
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuItem asChild>
                    <Link
                      to="/notifications"
                      className="flex items-center gap-2.5 px-3 py-2 text-sm text-gray-200 hover:text-primary hover:bg-primary/10 rounded-lg cursor-pointer transition-colors group"
                    >
                      <Bell className="h-4 w-4 text-primary/70 group-hover:text-primary" />
                      <span>Notifications</span>
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuSeparator className="bg-primary/20 my-1" />

                  <DropdownMenuItem
                    onClick={logout}
                    className="flex items-center gap-2.5 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg cursor-pointer transition-colors"
                  >
                    <LogOut className="h-4 w-4 text-red-400" />
                    <span>Logout</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link to="/login">
                <Button className="bg-white hover:bg-slate-200 text-black font-bold h-8 sm:h-8.5 px-3.5 sm:px-4 rounded-lg text-xs sm:text-sm shadow-sm transition-all border-0">
                  Login
                </Button>
              </Link>
            )}

            {/* Mobile Menu Hamburger - Borderless */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden h-8 w-8 sm:h-8.5 sm:w-8.5 text-white/80 hover:text-white hover:bg-white/10 rounded-lg flex items-center justify-center transition-colors cursor-pointer border-0 p-0"
              aria-label="Toggle navigation menu"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-primary/20 bg-[#080f1f] shadow-2xl">
          <div className="container mx-auto px-4 py-4 space-y-2">
            {showDownloadOption && (
              <div className="mb-4 p-4 bg-gradient-to-r from-blue-600 via-sky-600 to-cyan-500 rounded-xl shadow-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={downloadIcon}
                      alt="Download"
                      className="h-8 w-8 object-contain"
                    />
                    <div>
                      <h3 className="text-white font-bold text-base">
                        {isInstalled ? "App Installed" : "Download the App"}
                      </h3>
                      <p className="text-white/80 text-xs">
                        {isInstalled
                          ? "BABA GAMING is on your device"
                          : "Install BABA GAMING on your device"}
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={handleInstallClick}
                    disabled={isLoading}
                    className="bg-white text-slate-950 hover:bg-white/90 font-bold px-4 py-2 rounded-lg text-sm disabled:opacity-50"
                  >
                    {isLoading
                      ? "Installing..."
                      : isInstalled
                      ? "Installed ✓"
                      : "Install"}
                  </Button>
                </div>
              </div>
            )}

            <Link to="/" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="ghost" className="w-full justify-start text-white hover:text-primary hover:bg-primary/10">
                Home
              </Button>
            </Link>
            <Link to="/products" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="ghost" className="w-full justify-start text-white hover:text-primary hover:bg-primary/10">
                Products
              </Button>
            </Link>
            <Link to="/contact" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="ghost" className="w-full justify-start text-white hover:text-primary hover:bg-primary/10">
                Contact Us
              </Button>
            </Link>
            <Link to="/refund-policy" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="ghost" className="w-full justify-start text-white hover:text-primary hover:bg-primary/10">
                Terms and Conditions
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Top-Up Modal */}
      <TopUpModal
        open={topUpModalOpen}
        onOpenChange={setTopUpModalOpen}
        onSuccess={() => setTopUpModalOpen(false)}
      />

      {/* iOS Installation Instructions Modal */}
      <AlertDialog open={showIOSModal} onOpenChange={setShowIOSModal}>
        <AlertDialogContent className="bg-slate-900 border-slate-800">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-slate-100 text-xl">
              Install BABA GAMING on iOS
            </AlertDialogTitle>
            <AlertDialogDescription className="text-slate-300 space-y-3 text-left">
              <p className="font-semibold">To install this app on your iPhone or iPad:</p>
              <ol className="list-decimal list-inside space-y-2 ml-2">
                <li>Tap the <strong>Share</strong> button at the bottom of Safari</li>
                <li>Scroll down and tap <strong>Add to Home Screen</strong></li>
                <li>Tap <strong>Add</strong> to confirm</li>
              </ol>
              <p className="mt-4 text-sm">
                The BABA GAMING icon will appear on your home screen!
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
        </AlertDialogContent>
      </AlertDialog>
    </header>
  );
};
