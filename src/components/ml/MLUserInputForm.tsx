import { User, Hash, Smartphone, Check, Loader2, AlertCircle, RotateCcw } from "lucide-react";
import { ProductStepContainer } from "@/components/product/ProductStepContainer";

interface MLUserInputFormProps {
  formData: {
    userId: string;
    zoneId: string;
    whatsapp: string;
  };
  onChange: (field: string, value: string) => void;
  errors: {
    userId?: string;
    zoneId?: string;
  };
  playerName: string | null;
  verifying: boolean;
  verifyError: string | null;
  onVerify: () => void;
  verificationEnabled: boolean;
}

export const MLUserInputForm = ({ formData, onChange, errors, playerName, verifying, verifyError, onVerify, verificationEnabled }: MLUserInputFormProps) => {
  const canVerify = /^\d{3,15}$/.test(formData.userId) && /^\d{1,8}$/.test(formData.zoneId);
  const isVerified = Boolean(playerName);

  return (
    <ProductStepContainer
      step={1}
      title="Account details"
      subtitle="Find your User ID & Zone ID in your MLBB profile page (e.g. 12345678 (1234))"
    >
      <div className="space-y-4">
        {/* User ID & Zone ID Dual Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              USER ID <span className="text-rose-400">*</span>
            </label>
            <div className="relative flex items-center">
              <div className="absolute left-3.5 text-slate-500 pointer-events-none">
                <User className="w-4 h-4" />
              </div>
              <input
                type="text"
                placeholder="e.g. 12345678"
                value={formData.userId}
                onChange={(e) => {
                  onChange("userId", e.target.value.replace(/\D/g, ""));
                }}
                className={`w-full h-11 pl-10 pr-4 rounded-xl bg-[#0e1626] border text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 transition-all ${
                  errors.userId
                    ? "border-rose-500 focus:ring-rose-500"
                    : "border-white/10 focus:border-cyan-400 focus:ring-cyan-400"
                }`}
              />
            </div>
            {errors.userId && (
              <p className="mt-1 text-xs text-rose-400">{errors.userId}</p>
            )}
          </div>

          <div>
            <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              ZONE ID <span className="text-rose-400">*</span>
            </label>
            <div className="relative flex items-center">
              <div className="absolute left-3.5 text-slate-500 pointer-events-none">
                <Hash className="w-4 h-4" />
              </div>
              <input
                type="text"
                placeholder="e.g. 1234"
                value={formData.zoneId}
                onChange={(e) => {
                  onChange("zoneId", e.target.value.replace(/\D/g, ""));
                }}
                className={`w-full h-11 pl-10 pr-4 rounded-xl bg-[#0e1626] border text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 transition-all ${
                  errors.zoneId
                    ? "border-rose-500 focus:ring-rose-500"
                    : "border-white/10 focus:border-cyan-400 focus:ring-cyan-400"
                }`}
              />
            </div>
            {errors.zoneId && (
              <p className="mt-1 text-xs text-rose-400">{errors.zoneId}</p>
            )}
          </div>
        </div>

        {/* Account verification (live check with the game) */}
        {verificationEnabled && <div aria-live="polite">
          {isVerified ? (
            <div className="flex items-center gap-3 rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-3">
              <Check className="w-5 h-5 text-emerald-400 shrink-0" />
              <div className="min-w-0">
                <p className="text-[11px] font-mono uppercase tracking-wider text-emerald-300">Account verified</p>
                <p className="text-base font-bold text-white truncate">{playerName}</p>
              </div>
            </div>
          ) : verifying ? (
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-slate-300">
              <Loader2 className="w-4 h-4 animate-spin text-cyan-400" /> Checking your account...
            </div>
          ) : verifyError ? (
            <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3">
              <AlertCircle className="w-4 h-4 text-rose-400 mt-0.5 shrink-0" />
              <p className="flex-1 text-sm text-rose-200">{verifyError}</p>
              <button type="button" onClick={onVerify} className="flex items-center gap-1 text-xs font-bold text-white hover:text-cyan-300">
                <RotateCcw className="w-3.5 h-3.5" /> Try again
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onVerify}
              disabled={!canVerify}
              className="w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 border bg-white/[0.03] hover:bg-white/[0.08] border-white/10 text-slate-300 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{canVerify ? "Check player name" : "Enter User ID and Zone ID to check"}</span>
            </button>
          )}
        </div>}

        {/* WhatsApp Receipt field */}
        <div>
          <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 mb-1.5">
            WhatsApp <span className="text-slate-500 font-normal">(Optional for delivery receipt)</span>
          </label>
          <div className="relative flex items-center">
            <div className="absolute left-3 text-slate-500 pointer-events-none">
              <Smartphone className="w-3.5 h-3.5" />
            </div>
            <input
              type="tel"
              placeholder="+977 98XXXXXXXX"
              value={formData.whatsapp}
              onChange={(e) => onChange("whatsapp", e.target.value)}
              className="w-full h-10 pl-9 pr-3.5 rounded-xl bg-[#0e1626] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
            />
          </div>
        </div>
      </div>
    </ProductStepContainer>
  );
};
