import { useState, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";

const Signup = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showRepeatPassword, setShowRepeatPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const { signup, loginWithGoogle, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const refCode = searchParams.get("ref") || "";

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard");
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      toast({
        title: "Email required",
        description: "Please enter your email address.",
        variant: "destructive",
      });
      return;
    }

    if (password.length < 8) {
      toast({
        title: "Weak password",
        description: "Password must be at least 8 characters long.",
        variant: "destructive",
      });
      return;
    }

    if (password !== repeatPassword) {
      toast({
        title: "Passwords do not match",
        description: "Please make sure your repeat password matches.",
        variant: "destructive",
      });
      return;
    }

    if (!termsAccepted) {
      toast({
        title: "Terms acceptance required",
        description: "Please accept the terms before creating your account.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    const username = trimmedEmail.split("@")[0];
    const { error } = await signup(trimmedEmail, password, username, refCode);

    if (!error) {
      localStorage.setItem("termsAccepted", "true");
      navigate("/dashboard");
    }

    setLoading(false);
  };

  const handleGoogleSignup = async () => {
    setGoogleLoading(true);
    localStorage.setItem("termsAccepted", "true");
    await loginWithGoogle();
    setGoogleLoading(false);
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 py-8 overflow-hidden bg-[#020611] select-none">
      {/* Background cinematic lighting & subtle cyan ambient glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Deep ambient background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#020713] via-[#040e22] to-[#01040a]" />

        {/* Top-center soft cyan ambient glow */}
        <div
          className="absolute -top-[10%] left-1/2 -translate-x-1/2 w-[70vw] max-w-[480px] h-[300px] rounded-full blur-[110px] opacity-25"
          style={{ background: "radial-gradient(circle, rgba(38,247,253,0.3) 0%, rgba(14,165,233,0.12) 50%, transparent 70%)" }}
        />

        {/* Bottom subtle blue accent */}
        <div
          className="absolute -bottom-[15%] right-1/4 w-[60vw] max-w-[450px] h-[320px] rounded-full blur-[130px] opacity-20"
          style={{ background: "radial-gradient(circle, rgba(14,165,233,0.25) 0%, rgba(38,247,253,0.08) 60%, transparent 70%)" }}
        />
      </div>

      {/* Main Sign Up Card */}
      <div className="relative z-10 w-full max-w-[380px] xs:max-w-[400px]">
        <div className="w-full rounded-2xl sm:rounded-3xl p-6 sm:p-7 bg-[#081120]/55 backdrop-blur-2xl border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.55),0_0_24px_0_rgba(38,247,253,0.06),inset_0_1px_1px_0_rgba(255,255,255,0.12)] transition-all">
          {/* Header */}
          <div className="text-center mb-5">
            <h1 className="text-2xl font-bold tracking-tight text-white mb-1">
              Sign Up
            </h1>
            <p className="text-xs text-slate-400 font-normal">
              Fill The Details Accurately...
            </p>
          </div>

          {/* Social Sign Up: Google Only */}
          <div className="flex justify-center mb-4">
            <button
              type="button"
              onClick={handleGoogleSignup}
              disabled={googleLoading}
              className="w-full max-w-[210px] h-10 rounded-lg bg-[#0a1628]/60 hover:bg-[#0f213a]/80 border border-slate-700/60 hover:border-slate-600 transition-all flex items-center justify-center gap-2.5 text-xs font-medium text-white shadow-sm active:scale-[0.98] disabled:opacity-75 cursor-pointer"
            >
              {googleLoading ? (
                <Loader2 className="w-4 h-4 animate-spin text-white" />
              ) : (
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.97 0 12s.45 3.82 1.25 5.42l4.03-3.15Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98Z"
                  />
                </svg>
              )}
              <span>Sign Up with Google</span>
            </button>
          </div>

          {/* "Or with" Divider */}
          <div className="my-4 flex items-center justify-center gap-3">
            <div className="flex-1 h-[1px] bg-slate-800/80" />
            <span className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">
              Or with
            </span>
            <div className="flex-1 h-[1px] bg-slate-800/80" />
          </div>

          {/* Sign Up Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* 1. Email */}
            <div className="space-y-1">
              <label htmlFor="email" className="block text-xs font-medium text-slate-300">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-10 px-3.5 rounded-lg bg-[#070e1c]/60 border border-slate-700/60 focus:border-cyan-400/70 focus:ring-1 focus:ring-cyan-400/30 text-sm text-white placeholder:text-slate-500 transition-all outline-none"
              />
            </div>

            {/* 2. Password */}
            <div className="space-y-1">
              <label htmlFor="password" className="block text-xs font-medium text-slate-300">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-10 pl-3.5 pr-10 rounded-lg bg-[#070e1c]/60 border border-slate-700/60 focus:border-cyan-400/70 focus:ring-1 focus:ring-cyan-400/30 text-sm text-white placeholder:text-slate-500 transition-all outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors focus:outline-none"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-slate-400 leading-tight pt-0.5">
                Use 8 or more characters with a mix of letters, numbers &amp; symbols.
              </p>
            </div>

            {/* 3. Repeat Password */}
            <div className="space-y-1">
              <label htmlFor="repeat-password" className="block text-xs font-medium text-slate-300">
                Repeat Password
              </label>
              <div className="relative">
                <input
                  id="repeat-password"
                  type={showRepeatPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={repeatPassword}
                  onChange={(e) => setRepeatPassword(e.target.value)}
                  className="w-full h-10 pl-3.5 pr-10 rounded-lg bg-[#070e1c]/60 border border-slate-700/60 focus:border-cyan-400/70 focus:ring-1 focus:ring-cyan-400/30 text-sm text-white placeholder:text-slate-500 transition-all outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowRepeatPassword(!showRepeatPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors focus:outline-none"
                >
                  {showRepeatPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* 4. Terms */}
            <div className="flex items-center gap-2 pt-1 pb-1">
              <input
                id="terms"
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="w-4 h-4 rounded border-slate-700 bg-slate-900/80 text-[#00b4d8] focus:ring-1 focus:ring-[#00b4d8]/50 cursor-pointer accent-[#00b4d8]"
              />
              <label htmlFor="terms" className="text-xs text-slate-300 cursor-pointer select-none">
                I accept the{" "}
                <Link
                  to="/refund-policy"
                  target="_blank"
                  className="text-[#00b4d8] hover:text-[#38bdf8] hover:underline font-medium transition-colors"
                >
                  Term
                </Link>
              </label>
            </div>

            {/* Main Button: Sign Up */}
            <button
              type="submit"
              disabled={loading}
              className="mt-4 w-full h-11 rounded-full font-semibold text-white text-sm tracking-wide bg-gradient-to-r from-[#00b8f4] via-[#009ee6] to-[#0070f3] shadow-[0_4px_16px_rgba(0,180,240,0.35)] hover:shadow-[0_6px_22px_rgba(0,180,240,0.5)] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer border-0 disabled:opacity-75 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin text-white" />
                  <span>Creating account...</span>
                </>
              ) : (
                "Sign Up"
              )}
            </button>
          </form>

          {/* Bottom */}
          <div className="mt-5 text-center text-xs text-slate-400 font-normal">
            <span>Already have an account? </span>
            <Link
              to="/login"
              className="text-[#00b4d8] hover:text-[#38bdf8] hover:underline font-medium transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
