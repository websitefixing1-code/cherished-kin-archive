import { useState, useEffect } from "react";
import { User, Check, Smartphone } from "lucide-react";
import { ProductStepContainer } from "@/components/product/ProductStepContainer";

export interface PubgFormData {
  pubgId: string;
  username: string;
  whatsapp?: string;
}

interface PubgUserInputFormProps {
  onDataChange: (data: PubgFormData) => void;
  initialData?: PubgFormData;
}

export const PubgUserInputForm = ({ onDataChange, initialData }: PubgUserInputFormProps) => {
  const [pubgId, setPubgId] = useState(initialData?.pubgId || "");
  const [username, setUsername] = useState(initialData?.username || "");
  const [whatsapp, setWhatsapp] = useState(initialData?.whatsapp || "");
  const [errors, setErrors] = useState({ pubgId: "", username: "" });
  const [isVerified, setIsVerified] = useState(false);

  useEffect(() => {
    const newErrors = {
      pubgId: pubgId && pubgId.length < 6 ? "PUBG ID must be at least 6 digits" : "",
      username: username && username.length < 3 ? "Username must be at least 3 characters" : "",
    };
    setErrors(newErrors);

    onDataChange({ pubgId, username, whatsapp });
  }, [pubgId, username, whatsapp]);

  const handleVerify = () => {
    if (pubgId.length >= 6) {
      setIsVerified(true);
    }
  };

  return (
    <ProductStepContainer
      step={1}
      title="Account details"
      subtitle="Not available for China, Japan, Korea, Taiwan and Vietnam region"
    >
      <div className="space-y-4">
        {/* User ID Field */}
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
              placeholder="e.g. User Id (e.g. 5123456789)"
              value={pubgId}
              onChange={(e) => {
                setPubgId(e.target.value);
                setIsVerified(false);
              }}
              className={`w-full h-11 pl-10 pr-4 rounded-xl bg-[#0e1626] border text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 transition-all ${
                errors.pubgId
                  ? "border-rose-500 focus:ring-rose-500"
                  : "border-white/10 focus:border-cyan-400 focus:ring-cyan-400"
              }`}
            />
          </div>

          {errors.pubgId && (
            <p className="mt-1 text-xs text-rose-400">{errors.pubgId}</p>
          )}
        </div>

        {/* Verify Action Button / Status (Matching Reference) */}
        <div>
          <button
            type="button"
            onClick={handleVerify}
            disabled={!pubgId || pubgId.length < 6}
            className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 border transition-all cursor-pointer ${
              isVerified
                ? "bg-cyan-500/15 border-cyan-400/40 text-[#26F7FD] shadow-[0_0_15px_rgba(38,247,253,0.15)]"
                : "bg-white/[0.03] hover:bg-white/[0.08] border-white/10 text-slate-300 hover:text-white"
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            <Check className="w-3.5 h-3.5" />
            <span>{isVerified ? "ID Verified & Ready" : "Verify Player ID"}</span>
          </button>
        </div>

        {/* In-game Username + WhatsApp Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div>
            <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              PUBG Username <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. In-game Name"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={`w-full h-10 px-3.5 rounded-xl bg-[#0e1626] border text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 transition-all ${
                errors.username
                  ? "border-rose-500 focus:ring-rose-500"
                  : "border-white/10 focus:border-cyan-400 focus:ring-cyan-400"
              }`}
            />
            {errors.username && (
              <p className="mt-1 text-xs text-rose-400">{errors.username}</p>
            )}
          </div>

          <div>
            <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              WhatsApp <span className="text-slate-500 font-normal">(For receipt)</span>
            </label>
            <div className="relative flex items-center">
              <div className="absolute left-3 text-slate-500 pointer-events-none">
                <Smartphone className="w-3.5 h-3.5" />
              </div>
              <input
                type="tel"
                placeholder="e.g. 98XXXXXXXX"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="w-full h-10 pl-9 pr-3.5 rounded-xl bg-[#0e1626] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
              />
            </div>
          </div>
        </div>
      </div>
    </ProductStepContainer>
  );
};
