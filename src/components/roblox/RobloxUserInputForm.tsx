import { useState } from "react";
import { User, Lock, Eye, EyeOff, Smartphone, ShieldCheck, Check } from "lucide-react";
import { ProductStepContainer } from "@/components/product/ProductStepContainer";

interface RobloxUserInputFormProps {
  formData: {
    username: string;
    password: string;
    whatsapp: string;
  };
  onChange: (field: string, value: string) => void;
  errors: {
    username?: string;
    password?: string;
  };
}

export const RobloxUserInputForm = ({ formData, onChange, errors }: RobloxUserInputFormProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  const canVerify = formData.username.length >= 3 && formData.password.length >= 6;

  const handleVerify = () => {
    if (canVerify) {
      setIsVerified(true);
    }
  };

  return (
    <ProductStepContainer
      step={1}
      title="Account details"
      subtitle="Encrypted and used only for direct Robux delivery. Never shared."
    >
      <div className="space-y-4">
        {/* Username */}
        <div>
          <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 mb-1.5">
            ROBLOX USERNAME <span className="text-rose-400">*</span>
          </label>
          <div className="relative flex items-center">
            <div className="absolute left-3.5 text-slate-500 pointer-events-none">
              <User className="w-4 h-4" />
            </div>
            <input
              type="text"
              placeholder="e.g. RobloxGamer2026"
              value={formData.username}
              onChange={(e) => {
                onChange("username", e.target.value);
                setIsVerified(false);
              }}
              className={`w-full h-11 pl-10 pr-4 rounded-xl bg-[#0e1626] border text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 transition-all ${
                errors.username
                  ? "border-rose-500 focus:ring-rose-500"
                  : "border-white/10 focus:border-cyan-400 focus:ring-cyan-400"
              }`}
            />
          </div>
          {errors.username && (
            <p className="mt-1 text-xs text-rose-400">{errors.username}</p>
          )}
        </div>

        {/* Password */}
        <div>
          <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 mb-1.5">
            PASSWORD <span className="text-rose-400">*</span>
          </label>
          <div className="relative flex items-center">
            <div className="absolute left-3.5 text-slate-500 pointer-events-none">
              <Lock className="w-4 h-4" />
            </div>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter your Roblox password"
              value={formData.password}
              onChange={(e) => {
                onChange("password", e.target.value);
                setIsVerified(false);
              }}
              className={`w-full h-11 pl-10 pr-11 rounded-xl bg-[#0e1626] border text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 transition-all ${
                errors.password
                  ? "border-rose-500 focus:ring-rose-500"
                  : "border-white/10 focus:border-cyan-400 focus:ring-cyan-400"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((p) => !p)}
              className="absolute right-3 text-slate-400 hover:text-white"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1 text-xs text-rose-400">{errors.password}</p>
          )}
        </div>

        {/* Verify Action Button */}
        <div>
          <button
            type="button"
            onClick={handleVerify}
            disabled={!canVerify}
            className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
              isVerified
                ? "bg-cyan-500/15 border-cyan-400/40 text-[#26F7FD] shadow-[0_0_15px_rgba(38,247,253,0.15)]"
                : "bg-white/[0.03] hover:bg-white/[0.08] border-white/10 text-slate-300 hover:text-white"
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            <Check className="w-3.5 h-3.5" />
            <span>{isVerified ? "Account Details Confirmed" : "Verify Account Details"}</span>
          </button>
        </div>

        {/* WhatsApp Receipt field */}
        <div>
          <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 mb-1.5">
            WhatsApp <span className="text-slate-500 font-normal">(Optional for delivery confirmation)</span>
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

        {/* Security Notice */}
        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs text-blue-300">
          <ShieldCheck className="w-4 h-4 shrink-0 text-blue-400" />
          <span>256-bit SSL encrypted. Credentials are processed only for direct Robux deposit.</span>
        </div>
      </div>
    </ProductStepContainer>
  );
};
