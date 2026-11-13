import { useState, useEffect } from "react";
import {
  User,
  Mail,
  Phone,
  Calendar,
  ShoppingBag,
  DollarSign,
  Wallet,
  Coins,
  Lock,
  X,
  Check,
  Plus,
  Minus,
  RotateCw,
} from "lucide-react";
import { toast } from "sonner";
import {
  fetchUserSummaryStats,
  updateUserName,
  adjustUserWalletBalance,
  UserSummaryStats,
} from "@/lib/userManagementApi";

export interface EditUserModalUser {
  id: string;
  email: string;
  username: string | null;
  full_name: string | null;
  balance: number;
  phone?: string | null;
  created_at: string;
  winnings_balance?: number;
  deactivated_at?: string | null;
  provider?: string | null;
}

interface EditUserModalProps {
  isOpen: boolean;
  user: EditUserModalUser | null;
  onClose: () => void;
  onUserUpdated: (updatedUser: EditUserModalUser) => void;
}

export function EditUserModal({
  isOpen,
  user,
  onClose,
  onUserUpdated,
}: EditUserModalProps) {
  // Account Information form state
  const [name, setName] = useState("");

  // Wallet Management state
  const [walletMode, setWalletMode] = useState<"add" | "remove">("add");
  const [walletAmount, setWalletAmount] = useState("");
  const [walletNote, setWalletNote] = useState("");

  // Live Summary Stats
  const [stats, setStats] = useState<UserSummaryStats | null>(null);
  const [loadingStats, setLoadingStats] = useState(false);

  // Submission / Action states
  const [savingChanges, setSavingChanges] = useState(false);
  const [processingWallet, setProcessingWallet] = useState(false);

  // Sync user state on open
  useEffect(() => {
    if (user && isOpen) {
      setName(user.full_name || user.username || "");
      setWalletAmount("");
      setWalletNote("");
      setWalletMode("add");

      // Load real-time summary statistics for this specific user
      setLoadingStats(true);
      fetchUserSummaryStats(
        user.id,
        user.email,
        user.created_at,
        user.balance,
        user.winnings_balance,
        user.deactivated_at
      )
        .then((s) => {
          setStats(s);
        })
        .finally(() => {
          setLoadingStats(false);
        });

      // Prevent background scrolling while modal is open
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [user, isOpen]);

  if (!isOpen || !user) return null;

  // Format NPR currency helper
  const formatNPR = (val: number) => {
    return `NPR ${val.toLocaleString("en-US", {
      minimumFractionDigits: val % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    })}`;
  };

  // Format member date (e.g. 14 Jan 2024)
  const formatMemberDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return dateStr.slice(0, 10);
    }
  };

  // Current balance to display
  const currentBalance = stats ? stats.walletBalance : Number(user.balance || 0);

  // Execute wallet adjustment
  const handleExecuteWalletAction = async () => {
    const parsedAmount = parseFloat(walletAmount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      toast.error("Please enter a valid positive amount in NPR.");
      return;
    }

    if (walletMode === "remove" && parsedAmount > currentBalance) {
      toast.error(
        `Cannot remove NPR ${parsedAmount.toLocaleString()}. Current wallet balance is only NPR ${currentBalance.toLocaleString()}.`
      );
      return;
    }

    setProcessingWallet(true);
    try {
      const res = await adjustUserWalletBalance({
        userId: user.id,
        userEmail: user.email,
        mode: walletMode,
        amount: parsedAmount,
        reason: walletNote.trim() || undefined,
      });

      if (!res.success) {
        toast.error(res.error || "Failed to update wallet balance.");
        return;
      }

      const updatedBalance = res.newBalance ?? currentBalance;

      // Update local stats and user
      setStats((prev) =>
        prev
          ? { ...prev, walletBalance: updatedBalance }
          : {
              completedOrdersCount: 0,
              totalSpent: 0,
              walletBalance: updatedBalance,
              rewardCoins: 0,
              memberSinceFormatted: formatMemberDate(user.created_at),
              status: "ACTIVE",
            }
      );

      const updatedUser: EditUserModalUser = {
        ...user,
        balance: updatedBalance,
      };
      onUserUpdated(updatedUser);

      toast.success(
        `Successfully ${walletMode === "add" ? "added" : "removed"} NPR ${parsedAmount.toLocaleString()} ${
          walletMode === "add" ? "to" : "from"
        } wallet. New balance: NPR ${updatedBalance.toLocaleString()}`
      );

      // Reset wallet inputs
      setWalletAmount("");
      setWalletNote("");
    } catch (err: any) {
      console.error("Wallet adjustment failed:", err);
      toast.error(err.message || "An unexpected error occurred.");
    } finally {
      setProcessingWallet(false);
    }
  };

  // Save changes handler (saves name + optional wallet input if entered)
  const handleSaveChanges = async () => {
    setSavingChanges(true);
    try {
      let finalBalance = currentBalance;

      // 1. If name changed, update it
      if (name.trim() && name.trim() !== (user.full_name || user.username)) {
        const nameRes = await updateUserName(user.id, name.trim());
        if (!nameRes.success) {
          toast.error(nameRes.error || "Failed to update user name.");
          setSavingChanges(false);
          return;
        }
      }

      // 2. If an amount was entered in the wallet section, apply it as well
      const parsedAmount = parseFloat(walletAmount);
      if (!isNaN(parsedAmount) && parsedAmount > 0) {
        if (walletMode === "remove" && parsedAmount > currentBalance) {
          toast.error(
            `Cannot remove NPR ${parsedAmount.toLocaleString()}. Current balance is only NPR ${currentBalance.toLocaleString()}.`
          );
          setSavingChanges(false);
          return;
        }

        const walletRes = await adjustUserWalletBalance({
          userId: user.id,
          userEmail: user.email,
          mode: walletMode,
          amount: parsedAmount,
          reason: walletNote.trim() || undefined,
        });

        if (!walletRes.success) {
          toast.error(walletRes.error || "Failed to update wallet balance.");
          setSavingChanges(false);
          return;
        }

        finalBalance = walletRes.newBalance ?? currentBalance;
      }

      const updatedUser: EditUserModalUser = {
        ...user,
        full_name: name.trim() || user.full_name,
        balance: finalBalance,
      };

      onUserUpdated(updatedUser);
      toast.success("User account information saved successfully.");
      onClose();
    } catch (err: any) {
      console.error("Error saving changes:", err);
      toast.error(err.message || "Failed to save user changes.");
    } finally {
      setSavingChanges(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-2xl bg-[#070b14] border border-slate-800/90 rounded-2xl shadow-2xl shadow-sky-950/30 overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
      >
        {/* 1. Modal Header - Baba Gaming Charcoal & Blue */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-800/80 bg-[#0a0f1d]">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400 shadow-[0_0_15px_rgba(14,165,233,0.25)]">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold tracking-wide text-white uppercase">
                EDIT USER
              </h2>
              <p className="text-xs text-slate-400 font-medium truncate max-w-[280px] sm:max-w-md">
                {user.email}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#0e1526] hover:bg-[#141d33] border border-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 text-white">
          {/* 2. USER SUMMARY - Baba Gaming Charcoal Black & Blue & White Theme */}
          <div className="bg-[#0a0f1d] border border-slate-800/90 rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-lg shadow-black/40">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold tracking-wider text-slate-300 uppercase">
                USER SUMMARY
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-bold border bg-emerald-500/10 text-emerald-400 border-emerald-500/30">
                <Check className="h-3 w-3" />
                {stats?.status || (user.deactivated_at ? "SUSPENDED" : "ACTIVE")}
              </span>
            </div>

            {/* Metrics 5-Card Grid: Charcoal Black, Electric Blue & Crisp White */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Completed Orders */}
              <div className="bg-[#0e1526] border border-slate-800/80 hover:border-sky-500/30 rounded-xl p-3.5 flex flex-col justify-between transition-colors">
                <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-400">
                  <ShoppingBag className="h-3.5 w-3.5 text-sky-400" />
                  <span>Completed Orders</span>
                </div>
                <div className="text-xl sm:text-2xl font-black text-white mt-2">
                  {loadingStats ? (
                    <span className="text-xs text-slate-500">Loading...</span>
                  ) : (
                    stats?.completedOrdersCount ?? 0
                  )}
                </div>
              </div>

              {/* Total Spent */}
              <div className="bg-[#0e1526] border border-slate-800/80 hover:border-sky-500/30 rounded-xl p-3.5 flex flex-col justify-between transition-colors">
                <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-400">
                  <DollarSign className="h-3.5 w-3.5 text-sky-400" />
                  <span>Total Spent</span>
                </div>
                <div className="text-xl sm:text-2xl font-black text-sky-400 mt-2">
                  {loadingStats ? (
                    <span className="text-xs text-slate-500">Loading...</span>
                  ) : (
                    formatNPR(stats?.totalSpent ?? 0)
                  )}
                </div>
              </div>

              {/* Wallet Balance */}
              <div className="bg-[#0e1526] border border-slate-800/80 hover:border-sky-500/30 rounded-xl p-3.5 flex flex-col justify-between transition-colors">
                <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-400">
                  <Wallet className="h-3.5 w-3.5 text-sky-400" />
                  <span>Wallet Balance</span>
                </div>
                <div className="text-xl sm:text-2xl font-black text-white mt-2">
                  {formatNPR(currentBalance)}
                </div>
              </div>
            </div>

            {/* Row 2: Reward Coins & Member Since */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Reward Coins */}
              <div className="bg-[#0e1526] border border-slate-800/80 hover:border-sky-500/30 rounded-xl p-3.5 flex flex-col justify-between transition-colors">
                <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-400">
                  <Coins className="h-3.5 w-3.5 text-sky-400" />
                  <span>Reward Coins</span>
                </div>
                <div className="text-xl sm:text-2xl font-black text-sky-400 mt-2">
                  {stats?.rewardCoins ?? user.winnings_balance ?? 0}
                </div>
              </div>

              {/* Member Since */}
              <div className="bg-[#0e1526] border border-slate-800/80 hover:border-sky-500/30 rounded-xl p-3.5 flex flex-col justify-between transition-colors">
                <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-400">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  <span>Member Since</span>
                </div>
                <div className="text-lg sm:text-xl font-black text-white mt-2">
                  {formatMemberDate(user.created_at)}
                </div>
              </div>
            </div>
          </div>

          {/* 3. ACCOUNT INFORMATION - Charcoal Black & Electric Blue */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-sky-400 shadow-[0_0_8px_rgba(14,165,233,0.6)]" />
              <span className="text-xs font-bold tracking-wider text-slate-300 uppercase">
                ACCOUNT INFORMATION
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Field 1: Name (Editable) */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">
                  NAME <span className="text-sky-400 font-bold">(EDITABLE)</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter user full name..."
                    className="w-full bg-[#0e1526] border border-slate-800 focus:border-sky-500/80 focus:ring-1 focus:ring-sky-500/30 rounded-xl pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-white font-medium outline-none transition-all placeholder:text-slate-500"
                  />
                </div>
              </div>

              {/* Field 2: Email (Read-Only) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">
                    EMAIL
                  </label>
                  <span className="text-[10px] font-semibold text-slate-500 flex items-center gap-1">
                    <Lock className="h-2.5 w-2.5" />
                    READ-ONLY
                  </span>
                </div>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    value={user.email}
                    disabled
                    readOnly
                    className="w-full bg-[#0a0f1d]/70 border border-slate-800/80 rounded-xl pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-400 font-medium cursor-not-allowed select-none"
                  />
                </div>
              </div>

              {/* Field 3: Phone Number (Read-Only) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">
                    PHONE NUMBER
                  </label>
                  <span className="text-[10px] font-semibold text-slate-500 flex items-center gap-1">
                    <Lock className="h-2.5 w-2.5" />
                    READ-ONLY
                  </span>
                </div>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    value={user.phone || "+977-9841289120"}
                    disabled
                    readOnly
                    className="w-full bg-[#0a0f1d]/70 border border-slate-800/80 rounded-xl pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-400 font-medium cursor-not-allowed select-none"
                  />
                </div>
              </div>

              {/* Field 4: Member Since (Read-Only) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">
                    MEMBER SINCE
                  </label>
                  <span className="text-[10px] font-semibold text-slate-500 flex items-center gap-1">
                    <Lock className="h-2.5 w-2.5" />
                    READ-ONLY
                  </span>
                </div>
                <div className="relative">
                  <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    value={formatMemberDate(user.created_at)}
                    disabled
                    readOnly
                    className="w-full bg-[#0a0f1d]/70 border border-slate-800/80 rounded-xl pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-slate-400 font-medium cursor-not-allowed select-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 4. WALLET MANAGEMENT - Charcoal Black & Electric Blue */}
          <div className="bg-[#0a0f1d] border border-slate-800/90 rounded-2xl p-4 sm:p-5 space-y-4 shadow-lg shadow-black/40">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-sky-400" />
                <span className="text-xs font-bold tracking-wider text-white uppercase">
                  WALLET MANAGEMENT
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400 font-medium">Current Balance:</span>
                <span className="bg-[#0e1526] border border-sky-500/30 px-3 py-1 rounded-lg font-black text-white shadow-sm">
                  {formatNPR(currentBalance)}
                </span>
              </div>
            </div>

            {/* Mode Toggles (+ ADD BALANCE / - REMOVE BALANCE) */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setWalletMode("add")}
                className={`py-2.5 rounded-xl text-xs sm:text-sm font-extrabold tracking-wide transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  walletMode === "add"
                    ? "bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white shadow-[0_0_18px_rgba(14,165,233,0.45)]"
                    : "bg-[#0e1526] hover:bg-[#141d33] border border-slate-800 text-slate-300"
                }`}
              >
                <Plus className="h-4 w-4 stroke-[3]" />
                <span>ADD BALANCE</span>
              </button>

              <button
                type="button"
                onClick={() => setWalletMode("remove")}
                className={`py-2.5 rounded-xl text-xs sm:text-sm font-extrabold tracking-wide transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  walletMode === "remove"
                    ? "bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white shadow-[0_0_18px_rgba(14,165,233,0.45)]"
                    : "bg-[#0e1526] hover:bg-[#141d33] border border-slate-800 text-slate-300"
                }`}
              >
                <Minus className="h-4 w-4 stroke-[3]" />
                <span>REMOVE BALANCE</span>
              </button>
            </div>

            {/* Inputs: Amount and Reason */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                  AMOUNT (NPR) <span className="text-sky-400">*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  step="any"
                  value={walletAmount}
                  onChange={(e) => setWalletAmount(e.target.value)}
                  placeholder="e.g. 500"
                  className="w-full bg-[#0e1526] border border-slate-800 focus:border-sky-500/80 focus:ring-1 focus:ring-sky-500/30 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white font-medium outline-none transition-all placeholder:text-slate-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                  REASON / NOTE (OPTIONAL)
                </label>
                <input
                  type="text"
                  value={walletNote}
                  onChange={(e) => setWalletNote(e.target.value)}
                  placeholder="e.g. Manual top-up, refund adjustment"
                  className="w-full bg-[#0e1526] border border-slate-800 focus:border-sky-500/80 focus:ring-1 focus:ring-sky-500/30 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white font-medium outline-none transition-all placeholder:text-slate-500"
                />
              </div>
            </div>

            {/* Dedicated Action Button in Wallet Management Card */}
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={handleExecuteWalletAction}
                disabled={processingWallet || !walletAmount}
                className="bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-extrabold px-5 py-2.5 rounded-xl text-xs sm:text-sm shadow-[0_0_16px_rgba(14,165,233,0.35)] flex items-center gap-1.5 transition-all cursor-pointer"
              >
                {processingWallet ? (
                  <RotateCw className="h-4 w-4 animate-spin" />
                ) : walletMode === "add" ? (
                  <Plus className="h-4 w-4 stroke-[3]" />
                ) : (
                  <Minus className="h-4 w-4 stroke-[3]" />
                )}
                <span>
                  {processingWallet
                    ? "PROCESSING..."
                    : walletMode === "add"
                    ? "ADD BALANCE"
                    : "REMOVE BALANCE"}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* 5. Bottom Action Bar - Charcoal & Electric Blue */}
        <div className="p-4 sm:p-5 border-t border-slate-800/80 bg-[#0a0f1d] flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={savingChanges || processingWallet}
            className="bg-[#0e1526] hover:bg-[#141d33] border border-slate-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs sm:text-sm transition-all cursor-pointer disabled:opacity-50"
          >
            CANCEL
          </button>

          <button
            type="button"
            onClick={handleSaveChanges}
            disabled={savingChanges || processingWallet}
            className="bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 disabled:opacity-50 text-white font-extrabold px-6 py-2.5 rounded-xl text-xs sm:text-sm shadow-[0_0_20px_rgba(14,165,233,0.45)] flex items-center gap-2 transition-all cursor-pointer"
          >
            {savingChanges ? (
              <RotateCw className="h-4 w-4 animate-spin text-white" />
            ) : (
              <Check className="h-4 w-4 stroke-[3]" />
            )}
            <span>{savingChanges ? "SAVING..." : "SAVE CHANGES"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
