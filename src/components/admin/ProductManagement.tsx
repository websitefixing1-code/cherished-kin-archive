import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  DEFAULT_PRODUCTS,
  GameProduct,
  ProductPackage,
  fetchPackagesForProduct,
  createPackage,
  updatePackage,
  deletePackage,
  togglePackageActive,
  bulkSavePackages,
} from "@/lib/productManagementApi";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { MLPricingEditor } from "./MLPricingEditor";
import {
  Gamepad2,
  Plus,
  RefreshCw,
  Save,
  Search,
  ChevronDown,
  ChevronUp,
  Package,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  Eye,
  Copy,
  Pencil,
  Trash2,
  X,
  Loader2,
  Check,
  Flame,
  Tag,
  Radio,
} from "lucide-react";
import { format } from "date-fns";

export const ProductManagement = () => {
  // Products list & selection
  const [products] = useState<GameProduct[]>(DEFAULT_PRODUCTS);
  const [selectedProduct, setSelectedProduct] = useState<GameProduct>(DEFAULT_PRODUCTS[0]);
  const [productSelectorOpen, setProductSelectorOpen] = useState(false);
  const [productFilterQuery, setProductFilterQuery] = useState("");

  // Packages state
  const [packages, setPackages] = useState<ProductPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSavingAll, setIsSavingAll] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Search & Sorting
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<string>("newest");

  // Sync status
  const [isSyncActive, setIsSyncActive] = useState(true);

  // Modals
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  // Active item in modal
  const [activePackage, setActivePackage] = useState<ProductPackage | null>(null);

  // Form states for Add / Edit
  const [formData, setFormData] = useState({
    packageName: "",
    points: "",
    sellingPrice: "",
    costPrice: "",
    badgeTag: "",
    requiresRedeemCode: false,
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load packages for currently selected product
  const loadPackages = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const data = await fetchPackagesForProduct(selectedProduct.id);
      setPackages(data);
      setIsSyncActive(true);
    } catch (err: any) {
      console.error("Failed to load packages:", err);
      setIsSyncActive(false);
      toast.error("Unable to load packages from database");
    } finally {
      if (!silent) setLoading(false);
      setIsRefreshing(false);
    }
  }, [selectedProduct.id]);

  useEffect(() => {
    loadPackages();
  }, [loadPackages]);

  // Real-time listener for database updates on game_product_prices
  useEffect(() => {
    const channel = supabase
      .channel("product_mgmt_realtime")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "game_product_prices",
        },
        () => {
          // Background reload when change detected
          loadPackages(true);
        }
      )
      .subscribe((status) => {
        setIsSyncActive(status === "SUBSCRIBED");
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadPackages]);

  // Handle manual refresh
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadPackages();
    toast.success("Packages refreshed");
  };

  // Toggle package active state
  const handleToggleActive = async (pkg: ProductPackage) => {
    const newActive = !pkg.active;
    // Optimistic UI update
    setPackages((prev) =>
      prev.map((p) => (p.id === pkg.id ? { ...p, active: newActive } : p))
    );

    try {
      await togglePackageActive(pkg.id, newActive);
      toast.success(newActive ? "Package enabled successfully." : "Package disabled successfully.");
    } catch (err) {
      // Revert on error
      setPackages((prev) =>
        prev.map((p) => (p.id === pkg.id ? { ...p, active: pkg.active } : p))
      );
      toast.error("Failed to update status");
    }
  };

  // Open Add Modal
  const handleOpenAdd = () => {
    setFormData({
      packageName: "",
      points: "100",
      sellingPrice: "100",
      costPrice: "80",
      badgeTag: "",
      requiresRedeemCode: false,
    });
    setFormErrors({});
    setAddModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (pkg: ProductPackage) => {
    setActivePackage(pkg);
    setFormData({
      packageName: pkg.package_name,
      points: String(pkg.points),
      sellingPrice: String(pkg.selling_price),
      costPrice: String(pkg.cost_price),
      badgeTag: pkg.badge_tag || "",
      requiresRedeemCode: pkg.requires_redeem_code,
    });
    setFormErrors({});
    setEditModalOpen(true);
  };

  // Open View Modal
  const handleOpenView = (pkg: ProductPackage) => {
    setActivePackage(pkg);
    setViewModalOpen(true);
  };

  // Handle Duplicate
  const handleDuplicate = (pkg: ProductPackage) => {
    setFormData({
      packageName: `${pkg.package_name} COPY`,
      points: String(pkg.points),
      sellingPrice: String(pkg.selling_price),
      costPrice: String(pkg.cost_price),
      badgeTag: pkg.badge_tag || "",
      requiresRedeemCode: pkg.requires_redeem_code,
    });
    setFormErrors({});
    setAddModalOpen(true);
    toast.info(`Duplicating ${pkg.package_name}`);
  };

  // Open Delete Confirmation
  const handleOpenDelete = (pkg: ProductPackage) => {
    setActivePackage(pkg);
    setDeleteModalOpen(true);
  };

  // Confirm Delete
  const handleConfirmDelete = async () => {
    if (!activePackage) return;
    setIsSubmitting(true);
    try {
      await deletePackage(activePackage.id);
      setPackages((prev) => prev.filter((p) => p.id !== activePackage.id));
      toast.success("✓ Package deleted successfully");
      setDeleteModalOpen(false);
      setActivePackage(null);
    } catch (err: any) {
      toast.error("✕ Failed to delete package");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Validate Form
  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formData.packageName.trim()) {
      errors.packageName = "Package name is required";
    }
    const pointsNum = Number(formData.points);
    if (isNaN(pointsNum) || pointsNum < 0) {
      errors.points = "Points/Diamonds must be a valid positive number";
    }
    const sellingNum = Number(formData.sellingPrice);
    if (isNaN(sellingNum) || sellingNum <= 0) {
      errors.sellingPrice = "Selling price must be greater than 0";
    }
    const costNum = Number(formData.costPrice);
    if (isNaN(costNum) || costNum < 0) {
      errors.costPrice = "Cost price cannot be negative";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Submit Add Package
  const handlePublishPackage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const newPkg = await createPackage({
        product_id: selectedProduct.id,
        package_name: formData.packageName.trim(),
        points: Number(formData.points),
        selling_price: Number(formData.sellingPrice),
        cost_price: Number(formData.costPrice),
        badge_tag: formData.badgeTag.trim() || null,
        requires_redeem_code: formData.requiresRedeemCode,
      });

      setPackages((prev) => [newPkg, ...prev]);
      toast.success("✓ Package added successfully");
      setAddModalOpen(false);
    } catch (err) {
      toast.error("✕ Failed to save package");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Submit Edit Package
  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePackage) return;
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const updates: Partial<ProductPackage> = {
        package_name: formData.packageName.trim(),
        points: Number(formData.points),
        selling_price: Number(formData.sellingPrice),
        cost_price: Number(formData.costPrice),
        badge_tag: formData.badgeTag.trim() || null,
        requires_redeem_code: formData.requiresRedeemCode,
        updated_at: new Date().toISOString(),
      };

      await updatePackage(activePackage.id, updates);

      setPackages((prev) =>
        prev.map((p) => (p.id === activePackage.id ? { ...p, ...updates } : p))
      );

      toast.success("✓ Package updated successfully");
      setEditModalOpen(false);
      setActivePackage(null);
    } catch (err) {
      toast.error("✕ Failed to save package");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Bulk Save All Changes
  const handleSaveAll = async () => {
    setIsSavingAll(true);
    try {
      await bulkSavePackages(packages);
      setHasUnsavedChanges(false);
      toast.success("✓ All package changes saved successfully");
    } catch (err) {
      toast.error("✕ Failed to save all changes");
    } finally {
      setIsSavingAll(false);
    }
  };

  // Computed Live Profit for modals
  const liveSelling = Number(formData.sellingPrice) || 0;
  const liveCost = Number(formData.costPrice) || 0;
  const liveProfit = liveSelling - liveCost;
  const isLoss = liveProfit < 0;

  // Filtered & Sorted Packages
  const filteredAndSortedPackages = useMemo(() => {
    let result = [...packages];

    // Filter by search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.package_name.toLowerCase().includes(q) ||
          (p.badge_tag && p.badge_tag.toLowerCase().includes(q)) ||
          String(p.selling_price).includes(q)
      );
    }

    // Sort
    result.sort((a, b) => {
      const profitA = a.selling_price - a.cost_price;
      const profitB = b.selling_price - b.cost_price;

      switch (sortBy) {
        case "newest":
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case "oldest":
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case "price_asc":
          return a.selling_price - b.selling_price;
        case "price_desc":
          return b.selling_price - a.selling_price;
        case "profit_asc":
          return profitA - profitB;
        case "profit_desc":
          return profitB - profitA;
        case "name_asc":
          return a.package_name.localeCompare(b.package_name);
        case "name_desc":
          return b.package_name.localeCompare(a.package_name);
        default:
          return 0;
      }
    });

    return result;
  }, [packages, searchQuery, sortBy]);

  // Dynamic Statistics
  const totalPackagesCount = packages.length;
  const activePackagesCount = packages.filter((p) => p.active).length;
  const disabledPackagesCount = packages.filter((p) => !p.active).length;
  const lastUpdatedDate = useMemo(() => {
    if (packages.length === 0) return "Never";
    const timestamps = packages.map((p) => new Date(p.updated_at || p.created_at).getTime());
    const maxTime = Math.max(...timestamps);
    try {
      return format(new Date(maxTime), "dd MMMM yyyy");
    } catch {
      return "28 July 2026";
    }
  }, [packages]);

  // Filtered products list for dropdown
  const filteredProducts = useMemo(() => {
    if (!productFilterQuery.trim()) return products;
    const q = productFilterQuery.toLowerCase();
    return products.filter((p) => p.name.toLowerCase().includes(q));
  }, [products, productFilterQuery]);

  return (
    <div className="space-y-6 text-slate-100 font-sans pb-16">
      {/* 2. Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-1.5">
            Product <span className="text-blue-500">Package</span>
          </h1>
          <p className="text-xs sm:text-sm text-blue-200/60 mt-1">
            Manage Game Products, Packages & Pricing
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={handleOpenAdd}
            className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-[0_0_20px_rgba(37,99,235,0.4)] flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>+ Add Package</span>
          </button>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="bg-[#0b101c] hover:bg-[#121b2f] border border-blue-900/40 text-slate-200 font-semibold text-xs sm:text-sm px-3.5 py-2.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-blue-400" : "text-blue-400"}`} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={handleSaveAll}
            disabled={isSavingAll}
            className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-[0_0_20px_rgba(37,99,235,0.4)] flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 active:scale-95"
          >
            {isSavingAll ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>Save All Changes</span>
          </button>
        </div>
      </div>

      {/* 3. Active Product Selector Card */}
      <div className="relative">
        <div className="bg-[#0a0f1d] border border-blue-900/40 rounded-2xl p-4 sm:p-5 flex items-center justify-between shadow-xl shadow-blue-950/20">
          <div className="flex items-center gap-3.5 min-w-0">
            {/* Gaming controller icon inside blue outlined square */}
            <div className="h-11 w-11 rounded-xl border border-blue-500/40 bg-blue-950/50 text-blue-400 flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(59,130,246,0.25)]">
              <Gamepad2 className="w-5 h-5" />
            </div>

            <div className="min-w-0">
              <span className="block text-[11px] font-bold tracking-widest text-blue-300/70 uppercase">
                ACTIVE PRODUCT
              </span>
              <div className="flex items-center gap-2 mt-0.5">
                <img
                  src={selectedProduct.iconUrl}
                  alt={selectedProduct.name}
                  className="w-5 h-5 rounded-md object-cover border border-blue-500/30 shrink-0"
                />
                <span className="text-base sm:text-lg font-black tracking-wide text-white truncate">
                  {selectedProduct.name}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setProductSelectorOpen((prev) => !prev)}
            className="bg-[#0e1628] hover:bg-[#152038] border border-blue-900/50 text-slate-200 hover:text-white font-semibold text-xs sm:text-sm px-4 py-2 rounded-xl flex items-center gap-2 transition-all cursor-pointer shrink-0"
          >
            <span>Select Product</span>
            {productSelectorOpen ? (
              <ChevronUp className="w-4 h-4 text-blue-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-blue-400" />
            )}
          </button>
        </div>

        {selectedProduct.id === "mobile_legends" && (
          <div className="mt-2"><MLPricingEditor /></div>
        )}

        {/* Product Selector Dropdown Panel */}
        {productSelectorOpen && (
          <div className="bg-[#070b14] border border-blue-900/60 rounded-2xl p-4 mt-2 shadow-2xl space-y-3 z-30 relative animate-in fade-in slide-in-from-top-2 duration-200">
            {/* Filter Input */}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Filter products..."
                value={productFilterQuery}
                onChange={(e) => setProductFilterQuery(e.target.value)}
                className="w-full bg-[#05080f] border border-blue-900/50 focus:border-blue-500 text-white text-xs sm:text-sm rounded-xl pl-9 pr-4 py-2.5 focus:outline-none transition-colors placeholder:text-slate-500 focus:ring-1 focus:ring-blue-500/40"
              />
            </div>

            {/* Products List */}
            <div className="max-h-72 overflow-y-auto space-y-1.5 pr-1">
              {filteredProducts.map((p) => {
                const isSelected = p.id === selectedProduct.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSelectedProduct(p);
                      setProductSelectorOpen(false);
                      setProductFilterQuery("");
                    }}
                    className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all text-left cursor-pointer ${
                      isSelected
                        ? "bg-[#0f1b33] border-blue-500/60 text-white shadow-[0_0_15px_rgba(59,130,246,0.15)]"
                        : "bg-[#0b101c]/80 border-blue-900/20 hover:bg-[#10172a] text-slate-300 hover:text-white"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={p.iconUrl}
                        alt={p.name}
                        className="w-7 h-7 rounded-lg object-cover border border-blue-500/30 shrink-0"
                      />
                      <span className="font-bold text-xs sm:text-sm uppercase tracking-wide truncate">
                        {p.name}
                      </span>
                    </div>

                    {/* Radio Indicator */}
                    <div
                      className={`h-5 w-5 rounded-full border-2 flex items-center justify-center transition-colors shrink-0 ${
                        isSelected
                          ? "border-blue-500 bg-blue-500/20"
                          : "border-slate-700"
                      }`}
                    >
                      {isSelected && <div className="h-2 w-2 rounded-full bg-blue-500" />}
                    </div>
                  </button>
                );
              })}

              {filteredProducts.length === 0 && (
                <div className="text-center py-6 text-slate-500 text-xs">
                  No products found matching "{productFilterQuery}"
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 4. Product Statistics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* TOTAL PACKAGES */}
        <div className="bg-[#0a0f1d] border border-blue-900/40 rounded-2xl p-4 sm:p-5 flex items-center justify-between shadow-lg shadow-blue-950/20">
          <div>
            <span className="block text-[11px] font-bold tracking-wider text-blue-200/60 uppercase">
              TOTAL PACKAGES
            </span>
            <span className="block text-2xl sm:text-3xl font-black text-white mt-1">
              {totalPackagesCount}
            </span>
          </div>
          <div className="h-10 w-10 rounded-xl border border-blue-500/30 bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0 shadow-[0_0_10px_rgba(59,130,246,0.2)]">
            <Package className="w-5 h-5" />
          </div>
        </div>

        {/* ACTIVE PACKAGES */}
        <div className="bg-[#0a0f1d] border border-blue-900/40 rounded-2xl p-4 sm:p-5 flex items-center justify-between shadow-lg shadow-blue-950/20">
          <div>
            <span className="block text-[11px] font-bold tracking-wider text-blue-200/60 uppercase">
              ACTIVE PACKAGES
            </span>
            <span className="block text-2xl sm:text-3xl font-black text-emerald-400 mt-1">
              {activePackagesCount}
            </span>
          </div>
          <div className="h-10 w-10 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        {/* DISABLED PACKAGES */}
        <div className="bg-[#0a0f1d] border border-blue-900/40 rounded-2xl p-4 sm:p-5 flex items-center justify-between shadow-lg shadow-blue-950/20">
          <div>
            <span className="block text-[11px] font-bold tracking-wider text-blue-200/60 uppercase">
              DISABLED PACKAGES
            </span>
            <span className="block text-2xl sm:text-3xl font-black text-slate-300 mt-1">
              {disabledPackagesCount}
            </span>
          </div>
          <div className="h-10 w-10 rounded-xl border border-slate-700 bg-slate-800/40 text-slate-300 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        {/* LAST UPDATED */}
        <div className="bg-[#0a0f1d] border border-blue-900/40 rounded-2xl p-4 sm:p-5 flex items-center justify-between shadow-lg shadow-blue-950/20">
          <div className="min-w-0 pr-2">
            <span className="block text-[11px] font-bold tracking-wider text-blue-200/60 uppercase">
              LAST UPDATED
            </span>
            <span className="block text-sm sm:text-base font-black text-blue-300 mt-1 truncate">
              {lastUpdatedDate}
            </span>
          </div>
          <div className="h-10 w-10 rounded-xl border border-blue-400/30 bg-blue-900/20 text-blue-300 flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 5. Search + Sort Control Bar */}
      <div className="bg-[#0a0f1d] border border-blue-900/40 rounded-2xl p-3 sm:p-3.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-lg shadow-blue-950/20">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search packages..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#070b14] border border-blue-900/40 focus:border-blue-500 text-white text-xs sm:text-sm rounded-xl pl-9 pr-8 py-2 focus:outline-none transition-colors placeholder:text-slate-500 focus:ring-1 focus:ring-blue-500/40"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Sort Dropdown */}
        <div className="flex items-center gap-2 self-end sm:self-auto">
          <span className="text-xs font-semibold text-blue-200/70">Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-[#070b14] border border-blue-900/40 text-white text-xs sm:text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-blue-500 cursor-pointer"
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="profit_asc">Profit: Low to High</option>
            <option value="profit_desc">Profit: High to Low</option>
            <option value="name_asc">Package Name A-Z</option>
            <option value="name_desc">Package Name Z-A</option>
          </select>
        </div>
      </div>

      {/* 6. Package Table & Responsive Cards */}
      <div className="bg-[#0a0f1d] border border-blue-900/40 rounded-2xl overflow-hidden shadow-xl shadow-blue-950/20">
        {loading ? (
          // Loading Skeleton
          <div className="p-6 space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-14 bg-blue-950/20 border border-blue-900/20 rounded-xl animate-pulse flex items-center justify-between px-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-900/20" />
                  <div className="w-36 h-4 bg-blue-900/20 rounded" />
                </div>
                <div className="w-20 h-4 bg-blue-900/20 rounded" />
                <div className="w-16 h-4 bg-blue-900/20 rounded" />
                <div className="w-16 h-4 bg-blue-900/20 rounded" />
                <div className="w-12 h-6 bg-blue-900/20 rounded-full" />
                <div className="w-24 h-6 bg-blue-900/20 rounded" />
              </div>
            ))}
          </div>
        ) : filteredAndSortedPackages.length === 0 ? (
          // Empty State
          <div className="text-center py-16 px-4">
            <Package className="w-12 h-12 text-blue-500/40 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-white">
              {searchQuery ? "No packages match your search" : "No packages found"}
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-sm mx-auto">
              {searchQuery
                ? "Try searching for a different keyword or clear your query."
                : `Add your first package for ${selectedProduct.name} to get started.`}
            </p>
            {!searchQuery && (
              <button
                type="button"
                onClick={handleOpenAdd}
                className="mt-4 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-[0_0_20px_rgba(37,99,235,0.4)] inline-flex items-center gap-1.5 cursor-pointer transition-all active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>+ Add Package</span>
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop / Tablet Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-blue-900/40 text-[11px] font-extrabold uppercase tracking-wider text-blue-200/70 bg-[#070b14]">
                    <th className="py-3.5 px-5">PACKAGE</th>
                    <th className="py-3.5 px-5">SELLING</th>
                    <th className="py-3.5 px-5">COST</th>
                    <th className="py-3.5 px-5">PROFIT</th>
                    <th className="py-3.5 px-5 text-center">ACTIVE</th>
                    <th className="py-3.5 px-5 text-right">ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-blue-950/40 text-sm">
                  {filteredAndSortedPackages.map((pkg) => {
                    const profit = pkg.selling_price - pkg.cost_price;
                    const isProfitNegative = profit < 0;

                    return (
                      <tr
                        key={pkg.id}
                        className="hover:bg-blue-950/20 transition-colors group"
                      >
                        {/* PACKAGE */}
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-lg bg-blue-950/80 border border-blue-500/40 flex items-center justify-center text-blue-400 text-xs font-bold shrink-0 shadow-[0_0_8px_rgba(59,130,246,0.25)]">
                              ◆
                            </div>
                            <div>
                              <span className="font-black text-white text-sm tracking-wide block">
                                {pkg.package_name}
                              </span>
                              {pkg.badge_tag && (
                                <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-500/15 border border-blue-500/40 text-blue-400 uppercase tracking-wider">
                                  {pkg.badge_tag}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* SELLING */}
                        <td className="py-4 px-5 font-black text-white">
                          NPR {pkg.selling_price}
                        </td>

                        {/* COST */}
                        <td className="py-4 px-5 text-slate-300 font-medium">
                          NPR {pkg.cost_price}
                        </td>

                        {/* PROFIT */}
                        <td className="py-4 px-5">
                          <span
                            className={`font-black ${
                              isProfitNegative ? "text-amber-400" : "text-blue-400"
                            }`}
                          >
                            NPR {profit}
                          </span>
                        </td>

                        {/* ACTIVE TOGGLE */}
                        <td className="py-4 px-5 text-center">
                          <button
                            type="button"
                            onClick={() => handleToggleActive(pkg)}
                            aria-label={`Toggle active for ${pkg.package_name}`}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer focus:outline-none ${
                              pkg.active ? "bg-blue-600 shadow-[0_0_12px_rgba(37,99,235,0.45)]" : "bg-[#151c2d]"
                            }`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                pkg.active ? "translate-x-6" : "translate-x-1"
                              }`}
                            />
                          </button>
                        </td>

                        {/* ACTIONS */}
                        <td className="py-4 px-5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* View */}
                            <button
                              type="button"
                              onClick={() => handleOpenView(pkg)}
                              title="View details"
                              className="h-8 w-8 rounded-lg bg-[#0e1628] hover:bg-[#152038] border border-blue-900/40 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5 text-blue-400" />
                            </button>

                            {/* Duplicate */}
                            <button
                              type="button"
                              onClick={() => handleDuplicate(pkg)}
                              title="Duplicate package"
                              className="h-8 w-8 rounded-lg bg-[#0e1628] hover:bg-[#152038] border border-blue-900/40 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5 text-blue-300" />
                            </button>

                            {/* Edit */}
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(pkg)}
                              title="Edit package"
                              className="h-8 px-2.5 rounded-lg bg-[#0e1628] hover:bg-[#152038] border border-blue-900/40 text-slate-300 hover:text-white flex items-center gap-1 text-xs font-semibold transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3 h-3 text-blue-400" />
                              <span>Edit</span>
                            </button>

                            {/* Delete */}
                            <button
                              type="button"
                              onClick={() => handleOpenDelete(pkg)}
                              title="Delete package"
                              className="h-8 w-8 rounded-lg bg-red-950/30 hover:bg-red-900/50 border border-red-500/20 text-red-400 hover:text-red-300 flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked Cards View */}
            <div className="md:hidden divide-y divide-blue-950/40">
              {filteredAndSortedPackages.map((pkg) => {
                const profit = pkg.selling_price - pkg.cost_price;
                const isProfitNegative = profit < 0;

                return (
                  <div key={pkg.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-lg bg-blue-950/80 border border-blue-500/40 flex items-center justify-center text-blue-400 text-xs font-bold shrink-0 shadow-[0_0_8px_rgba(59,130,246,0.25)]">
                          ◆
                        </div>
                        <div>
                          <span className="font-black text-white text-sm block">
                            {pkg.package_name}
                          </span>
                          {pkg.badge_tag && (
                            <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-500/15 border border-blue-500/40 text-blue-400 uppercase">
                              {pkg.badge_tag}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Active toggle */}
                      <button
                        type="button"
                        onClick={() => handleToggleActive(pkg)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
                          pkg.active ? "bg-blue-600 shadow-[0_0_12px_rgba(37,99,235,0.45)]" : "bg-[#151c2d]"
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            pkg.active ? "translate-x-6" : "translate-x-1"
                          }`}
                        />
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-2 py-2 px-3 bg-[#070b14] rounded-xl border border-blue-900/40 text-center text-xs">
                      <div>
                        <span className="text-blue-200/60 text-[10px] block uppercase font-bold">
                          Selling
                        </span>
                        <span className="font-black text-white mt-0.5 block">
                          NPR {pkg.selling_price}
                        </span>
                      </div>
                      <div>
                        <span className="text-blue-200/60 text-[10px] block uppercase font-bold">
                          Cost
                        </span>
                        <span className="font-medium text-slate-300 mt-0.5 block">
                          NPR {pkg.cost_price}
                        </span>
                      </div>
                      <div>
                        <span className="text-blue-200/60 text-[10px] block uppercase font-bold">
                          Profit
                        </span>
                        <span
                          className={`font-black mt-0.5 block ${
                            isProfitNegative ? "text-amber-400" : "text-blue-400"
                          }`}
                        >
                          NPR {profit}
                        </span>
                      </div>
                    </div>

                    {/* Actions bar */}
                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleOpenView(pkg)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#0e1628] border border-blue-900/40 text-slate-300 text-xs font-semibold flex items-center gap-1"
                      >
                        <Eye className="w-3 h-3 text-blue-400" />
                        <span>View</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicate(pkg)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#0e1628] border border-blue-900/40 text-slate-300 text-xs font-semibold flex items-center gap-1"
                      >
                        <Copy className="w-3 h-3 text-blue-300" />
                        <span>Duplicate</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(pkg)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#0e1628] border border-blue-900/40 text-slate-300 text-xs font-semibold flex items-center gap-1"
                      >
                        <Pencil className="w-3 h-3 text-blue-400" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenDelete(pkg)}
                        className="p-1.5 rounded-lg bg-red-950/30 text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* ============================================================ */}
      {/* 7. ADD PACKAGE MODAL */}
      {/* ============================================================ */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#0b0f19] border border-blue-900/50 rounded-2xl w-full max-w-lg shadow-2xl shadow-blue-950/50 overflow-hidden p-6 space-y-5 animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full border border-blue-500/40 bg-blue-950/50 text-blue-400 flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(59,130,246,0.3)]">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">Add New Package</h3>
                  <p className="text-xs text-blue-200/60">
                    Publishing to <span className="text-white font-bold">{selectedProduct.name}</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handlePublishPackage} className="space-y-4">
              {/* Package Name */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Package Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. 1080 Diamonds"
                  value={formData.packageName}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, packageName: e.target.value }))
                  }
                  className="w-full bg-[#070b14] border border-blue-900/40 focus:border-blue-500 text-white text-sm rounded-xl px-3.5 py-2.5 focus:outline-none transition-colors focus:ring-1 focus:ring-blue-500/40"
                />
                {formErrors.packageName && (
                  <p className="text-xs text-red-400 mt-1">{formErrors.packageName}</p>
                )}
              </div>

              {/* 3 side-by-side inputs: Points / Diamonds, Selling Price, Cost Price */}
              <div className="grid grid-cols-3 gap-3">
                {/* Points */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5 truncate">
                    Points / {selectedProduct.packageUnit} *
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="100"
                    value={formData.points}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, points: e.target.value }))
                    }
                    className="w-full bg-[#070b14] border border-blue-900/40 focus:border-blue-500 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none transition-colors focus:ring-1 focus:ring-blue-500/40"
                  />
                  {formErrors.points && (
                    <p className="text-[10px] text-red-400 mt-1">{formErrors.points}</p>
                  )}
                </div>

                {/* Selling Price */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5 truncate">
                    Selling Price *
                  </label>
                  <input
                    type="number"
                    min="1"
                    placeholder="100"
                    value={formData.sellingPrice}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, sellingPrice: e.target.value }))
                    }
                    className="w-full bg-[#070b14] border border-blue-900/40 focus:border-blue-500 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none transition-colors focus:ring-1 focus:ring-blue-500/40"
                  />
                  {formErrors.sellingPrice && (
                    <p className="text-[10px] text-red-400 mt-1">{formErrors.sellingPrice}</p>
                  )}
                </div>

                {/* Cost Price */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5 truncate">
                    Cost Price *
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="80"
                    value={formData.costPrice}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, costPrice: e.target.value }))
                    }
                    className="w-full bg-[#070b14] border border-blue-900/40 focus:border-blue-500 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none transition-colors focus:ring-1 focus:ring-blue-500/40"
                  />
                  {formErrors.costPrice && (
                    <p className="text-[10px] text-red-400 mt-1">{formErrors.costPrice}</p>
                  )}
                </div>
              </div>

              {/* Live Profit Preview Card */}
              <div
                className={`flex items-center justify-between p-3.5 rounded-xl border ${
                  isLoss
                    ? "bg-amber-950/20 border-amber-500/30"
                    : "bg-[#070b14] border-blue-900/40"
                }`}
              >
                <span className="text-xs text-blue-200/70 font-semibold">
                  Package profit
                </span>
                <span
                  className={`font-black text-sm ${
                    isLoss ? "text-amber-400" : "text-blue-400"
                  }`}
                >
                  NPR {liveProfit} {isLoss && "(Loss Warning)"}
                </span>
              </div>

              {/* Badge Tag (Optional) */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Badge Tag (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. POPULAR, BEST VALUE, HOT, 10% EXTRA"
                  value={formData.badgeTag}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, badgeTag: e.target.value }))
                  }
                  className="w-full bg-[#070b14] border border-blue-900/40 focus:border-blue-500 text-white text-sm rounded-xl px-3.5 py-2.5 focus:outline-none transition-colors focus:ring-1 focus:ring-blue-500/40"
                />
              </div>

              {/* Requires Redeem Code */}
              <label className="flex items-center justify-between p-3.5 rounded-xl bg-[#070b14] border border-blue-900/40 cursor-pointer hover:border-blue-500/40 transition-colors">
                <div className="pr-4">
                  <span className="block text-xs font-bold text-white">
                    Requires Redeem Code
                  </span>
                  <span className="block text-[11px] text-slate-400 mt-0.5 leading-snug">
                    Reserve and automatically deliver voucher inventory after successful payment.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={formData.requiresRedeemCode}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, requiresRedeemCode: e.target.checked }))
                  }
                  className="w-4 h-4 rounded bg-[#0b101c] border-blue-900/60 text-blue-600 focus:ring-blue-500 shrink-0 cursor-pointer"
                />
              </label>

              {/* Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-[#0e1628] hover:bg-[#152038] border border-blue-900/40 text-slate-300 hover:text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm shadow-[0_0_20px_rgba(37,99,235,0.4)] flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 active:scale-95"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                  <span>+ Publish Package</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* ============================================================ */}
      {/* 8. EDIT PACKAGE MODAL */}
      {/* ============================================================ */}
      {editModalOpen && activePackage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#0b0f19] border border-blue-900/50 rounded-2xl w-full max-w-lg shadow-2xl shadow-blue-950/50 overflow-hidden p-6 space-y-5 animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="h-10 w-10 rounded-full border border-blue-500/40 bg-blue-950/50 text-blue-400 flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(59,130,246,0.3)]">
                  <Pencil className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">
                    Edit Package: {activePackage.package_name}
                  </h3>
                  <p className="text-xs text-blue-200/60">
                    Product: <span className="text-white font-bold">{selectedProduct.name}</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveEdit} className="space-y-4">
              {/* Package Name */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Package Name *
                </label>
                <input
                  type="text"
                  value={formData.packageName}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, packageName: e.target.value }))
                  }
                  className="w-full bg-[#070b14] border border-blue-900/40 focus:border-blue-500 text-white text-sm rounded-xl px-3.5 py-2.5 focus:outline-none transition-colors focus:ring-1 focus:ring-blue-500/40"
                />
                {formErrors.packageName && (
                  <p className="text-xs text-red-400 mt-1">{formErrors.packageName}</p>
                )}
              </div>

              {/* 3 side-by-side inputs: Points / Diamonds, Selling Price, Cost Price */}
              <div className="grid grid-cols-3 gap-3">
                {/* Points */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5 truncate">
                    Points / {selectedProduct.packageUnit} *
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="100"
                    value={formData.points}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, points: e.target.value }))
                    }
                    className="w-full bg-[#070b14] border border-blue-900/40 focus:border-blue-500 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none transition-colors focus:ring-1 focus:ring-blue-500/40"
                  />
                  {formErrors.points && (
                    <p className="text-[10px] text-red-400 mt-1">{formErrors.points}</p>
                  )}
                </div>

                {/* Price (Rs / NPR) */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5 truncate">
                    Selling Price *
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.sellingPrice}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, sellingPrice: e.target.value }))
                    }
                    className="w-full bg-[#070b14] border border-blue-900/40 focus:border-blue-500 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none transition-colors focus:ring-1 focus:ring-blue-500/40"
                  />
                  {formErrors.sellingPrice && (
                    <p className="text-[10px] text-red-400 mt-1">{formErrors.sellingPrice}</p>
                  )}
                </div>

                {/* Cost Price (NPR) */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5 truncate">
                    Cost Price *
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.costPrice}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, costPrice: e.target.value }))
                    }
                    className="w-full bg-[#070b14] border border-blue-900/40 focus:border-blue-500 text-white text-sm rounded-xl px-3 py-2.5 focus:outline-none transition-colors focus:ring-1 focus:ring-blue-500/40"
                  />
                  {formErrors.costPrice && (
                    <p className="text-[10px] text-red-400 mt-1">{formErrors.costPrice}</p>
                  )}
                </div>
              </div>

              {/* Live Profit Preview Card */}
              <div
                className={`flex items-center justify-between p-3.5 rounded-xl border ${
                  isLoss
                    ? "bg-amber-950/20 border-amber-500/30"
                    : "bg-[#070b14] border-blue-900/40"
                }`}
              >
                <span className="text-xs text-blue-200/70 font-semibold">
                  Calculated Margin (Profit)
                </span>
                <span
                  className={`font-black text-sm ${
                    isLoss ? "text-amber-400" : "text-blue-400"
                  }`}
                >
                  NPR {liveProfit} {isLoss && "(Negative Margin Warning)"}
                </span>
              </div>

              {/* Badge Tag */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Badge Tag
                </label>
                <input
                  type="text"
                  placeholder="Hot"
                  value={formData.badgeTag}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, badgeTag: e.target.value }))
                  }
                  className="w-full bg-[#070b14] border border-blue-900/40 focus:border-blue-500 text-white text-sm rounded-xl px-3.5 py-2.5 focus:outline-none transition-colors focus:ring-1 focus:ring-blue-500/40"
                />
              </div>

              {/* Requires Redeem Code */}
              <label className="flex items-center justify-between p-3.5 rounded-xl bg-[#070b14] border border-blue-900/40 cursor-pointer hover:border-blue-500/40 transition-colors">
                <div className="pr-4">
                  <span className="block text-xs font-bold text-white">
                    Requires Redeem Code
                  </span>
                  <span className="block text-[11px] text-slate-400 mt-0.5 leading-snug">
                    Reserve and automatically deliver voucher inventory after successful payment.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={formData.requiresRedeemCode}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, requiresRedeemCode: e.target.checked }))
                  }
                  className="w-4 h-4 rounded bg-[#0b101c] border-blue-900/60 text-blue-600 focus:ring-blue-500 shrink-0 cursor-pointer"
                />
              </label>

              {/* Bottom Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-[#0e1628] hover:bg-[#152038] border border-blue-900/40 text-slate-300 hover:text-white font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm shadow-[0_0_20px_rgba(37,99,235,0.4)] flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 active:scale-95"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 9. VIEW PACKAGE MODAL */}
      {/* ============================================================ */}
      {viewModalOpen && activePackage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#0b0f19] border border-blue-900/50 rounded-2xl w-full max-w-md shadow-2xl shadow-blue-950/50 overflow-hidden p-6 space-y-5 animate-in zoom-in-95 duration-200">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl border border-blue-500/40 bg-blue-950/50 text-blue-400 flex items-center justify-center shrink-0">
                  <Eye className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-black text-white">Package Details</h3>
              </div>
              <button
                type="button"
                onClick={() => setViewModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 bg-[#070b14] p-4 rounded-xl border border-blue-900/40 text-sm">
              <div className="flex justify-between py-1 border-b border-blue-900/30">
                <span className="text-slate-400">Package Name:</span>
                <span className="font-bold text-white">{activePackage.package_name}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-blue-900/30">
                <span className="text-slate-400">Product:</span>
                <span className="font-bold text-white">{selectedProduct.name}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-blue-900/30">
                <span className="text-slate-400">Points / Diamonds:</span>
                <span className="font-bold text-white">{activePackage.points}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-blue-900/30">
                <span className="text-slate-400">Selling Price:</span>
                <span className="font-bold text-white">NPR {activePackage.selling_price}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-blue-900/30">
                <span className="text-slate-400">Cost Price:</span>
                <span className="font-medium text-slate-300">NPR {activePackage.cost_price}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-blue-900/30">
                <span className="text-slate-400">Profit:</span>
                <span className="font-bold text-blue-400">
                  NPR {activePackage.selling_price - activePackage.cost_price}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-blue-900/30">
                <span className="text-slate-400">Badge Tag:</span>
                <span className="font-semibold text-blue-300">
                  {activePackage.badge_tag || "None"}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-blue-900/30">
                <span className="text-slate-400">Status:</span>
                <span
                  className={`font-bold ${
                    activePackage.active ? "text-emerald-400" : "text-slate-400"
                  }`}
                >
                  {activePackage.active ? "ACTIVE" : "DISABLED"}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Redeem Code Required:</span>
                <span className="font-semibold text-white">
                  {activePackage.requires_redeem_code ? "YES" : "NO"}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setViewModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#0e1628] hover:bg-[#152038] border border-blue-900/40 text-slate-300 hover:text-white font-semibold text-xs transition-colors cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setViewModalOpen(false);
                  handleOpenEdit(activePackage);
                }}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md transition-colors cursor-pointer flex items-center gap-1.5 active:scale-95"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit Package</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 11. DELETE CONFIRMATION MODAL */}
      {/* ============================================================ */}
      {deleteModalOpen && activePackage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#0b0f19] border border-blue-900/50 rounded-2xl w-full max-w-sm shadow-2xl shadow-blue-950/50 overflow-hidden p-6 space-y-4 animate-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full border border-red-500/30 bg-red-950/40 text-red-500 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-white">Delete Package?</h3>
                <p className="text-xs text-slate-400">This action cannot be undone.</p>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-[#070b14] p-3 rounded-xl border border-blue-900/40">
              Are you sure you want to delete{" "}
              <strong className="text-white font-bold">{activePackage.package_name}</strong>?
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#0e1628] hover:bg-[#152038] border border-blue-900/40 text-slate-300 hover:text-white font-semibold text-xs transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isSubmitting}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-1.5 active:scale-95"
              >
                {isSubmitting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                <span>Delete Package</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
