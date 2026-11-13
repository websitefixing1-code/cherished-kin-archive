import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { User, Smartphone, Check, Loader2, AlertCircle, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ProductStepContainer } from "@/components/product/ProductStepContainer";
import { verifyFreeFirePlayer } from "@/lib/ffVerifyApi";

const formSchema = z.object({
  uid: z.string()
    .min(6, "UID must be at least 6 digits")
    .regex(/^\d+$/, "UID must contain only numbers"),
  username: z.string().optional(),
  whatsapp: z.string()
    .optional()
    .refine(
      (val) => !val || (val.length >= 10 && /^[0-9+\s()-]+$/.test(val)),
      { message: "Invalid WhatsApp number format" }
    ),
});

export type UserFormData = z.infer<typeof formSchema> & { playerName?: string | null; region?: string | null };

interface UserInputFormProps {
  onDataChange: (data: UserFormData) => void;
  initialData?: Partial<UserFormData>;
}

export const UserInputForm = ({ onDataChange, initialData }: UserInputFormProps) => {
  const [playerName, setPlayerName] = useState<string | null>(initialData?.playerName ?? null);
  const [region, setRegion] = useState<string | null>(initialData?.region ?? null);
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const reqId = useRef(0);

  const form = useForm<UserFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      uid: initialData?.uid || "",
      username: initialData?.username || "",
      whatsapp: initialData?.whatsapp || "",
    },
    mode: "onChange",
  });

  const { watch } = form;
  const uidValue = watch("uid");
  const usernameValue = watch("username");
  const whatsappValue = watch("whatsapp");
  const canVerify = /^\d{6,15}$/.test(uidValue || "");
  const isVerified = Boolean(playerName);

  useEffect(() => {
    onDataChange({ uid: uidValue || "", username: usernameValue, whatsapp: whatsappValue, playerName, region });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uidValue, usernameValue, whatsappValue, playerName, region]);

  const handleVerify = useCallback(async () => {
    const id = form.getValues("uid");
    if (!/^\d{6,15}$/.test(id)) return;
    const my = ++reqId.current;
    setVerifying(true);
    setVerifyError(null);
    const r = await verifyFreeFirePlayer(id);
    if (my !== reqId.current) return;
    setVerifying(false);
    if (r.ok) { setPlayerName(r.name); setRegion(r.region); }
    else setVerifyError(r.message);
  }, [form]);

  // Auto-check shortly after typing stops
  useEffect(() => {
    if (!canVerify || isVerified) return;
    const t = setTimeout(() => { void handleVerify(); }, 800);
    return () => clearTimeout(t);
  }, [uidValue, canVerify, isVerified, handleVerify]);

  return (
    <ProductStepContainer
      step={1}
      title="Account details"
      subtitle="Direct UID top-up. No password required."
    >
      <Form {...form}>
        <form className="space-y-4">
          {/* In-Game UID */}
          <FormField
            control={form.control}
            name="uid"
            render={({ field }) => (
              <FormItem>
                <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                  PLAYER UID <span className="text-rose-400">*</span>
                </label>
                <FormControl>
                  <div className="relative flex items-center">
                    <div className="absolute left-3.5 text-slate-500 pointer-events-none">
                      <User className="w-4 h-4" />
                    </div>
                    <input
                      placeholder="e.g. 123456789 (Player UID)"
                      type="text"
                      inputMode="numeric"
                      className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#0e1626] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                      {...field}
                      onChange={(e) => {
                        e.target.value = e.target.value.replace(/\D/g, "");
                        field.onChange(e);
                        reqId.current++;
                        setPlayerName(null);
                        setRegion(null);
                        setVerifying(false);
                        setVerifyError(null);
                      }}
                    />
                  </div>
                </FormControl>
                <FormMessage className="text-xs text-rose-400" />
              </FormItem>
            )}
          />

          {/* Live account verification */}
          <div aria-live="polite">
            {isVerified ? (
              <div className="flex items-center gap-3 rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-3">
                <Check className="w-5 h-5 text-emerald-400 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] font-mono uppercase tracking-wider text-emerald-300">Account verified{region ? ` · ${region}` : ""}</p>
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
                <button type="button" onClick={handleVerify} className="flex items-center gap-1 text-xs font-bold text-white hover:text-cyan-300">
                  <RotateCcw className="w-3.5 h-3.5" /> Try again
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleVerify}
                disabled={!canVerify}
                className="w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 border bg-white/[0.03] hover:bg-white/[0.08] border-white/10 text-slate-300 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{canVerify ? "Check player name" : "Enter your Player UID to check"}</span>
              </button>
            )}
          </div>


          {/* Optional In-game Username + WhatsApp */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                    IGN / Username <span className="text-slate-500 font-normal">(Optional)</span>
                  </label>
                  <FormControl>
                    <input
                      placeholder="e.g. FreeFireName"
                      className="w-full h-10 px-3.5 rounded-xl bg-[#0e1626] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-xs text-rose-400" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="whatsapp"
              render={({ field }) => (
                <FormItem>
                  <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                    WhatsApp <span className="text-slate-500 font-normal">(For order receipt)</span>
                  </label>
                  <FormControl>
                    <div className="relative flex items-center">
                      <div className="absolute left-3 text-slate-500 pointer-events-none">
                        <Smartphone className="w-3.5 h-3.5" />
                      </div>
                      <input
                        placeholder="+977 98XXXXXXXX"
                        type="tel"
                        className="w-full h-10 pl-9 pr-3.5 rounded-xl bg-[#0e1626] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                        {...field}
                      />
                    </div>
                  </FormControl>
                  <FormMessage className="text-xs text-rose-400" />
                </FormItem>
              )}
            />
          </div>
        </form>
      </Form>
    </ProductStepContainer>
  );
};
