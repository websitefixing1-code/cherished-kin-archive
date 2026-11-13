import { useState, useEffect } from "react";
import { useNavigate, Link } from "@/lib/router-compat";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { User, Lock, Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { productionUrl } from "@/config/site";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // Forgot password modal
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetSending, setResetSending] = useState(false);

  const { login, loginWithGoogle, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard");
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) return;
    setLoading(true);

    let targetEmail = username.trim();

    // If input is a username without '@', look up corresponding email
    if (!targetEmail.includes("@")) {
      try {
        const { data: profile } = await supabase
          .from("profiles")
          .select("email")
          .ilike("username", targetEmail)
          .maybeSingle();

        if (profile?.email) {
          targetEmail = profile.email;
        }
      } catch {
        // Fall back to targetEmail
      }
    }

    const { error } = await login(targetEmail, password);
    if (!error) {
      navigate("/dashboard");
    }
    setLoading(false);
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    await loginWithGoogle();
    setGoogleLoading(false);
  };

  const handleSendResetLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    setResetSending(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(resetEmail.trim(), {
        redirectTo: productionUrl("/reset-password"),
      });

      if (error) throw error;

      toast({
        title: "Reset link sent",
        description: "Please check your email inbox for password reset instructions.",
      });
      setForgotOpen(false);
      setResetEmail("");
    } catch (err: any) {
      toast({
        title: "Failed to send reset link",
        description: err.message || "Could not process password reset.",
        variant: "destructive",
      });
    } finally {
      setResetSending(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 overflow-hidden bg-[#030a18] select-none">
      {/* Background cinematic lighting & glow streaks matching reference */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Deep ambient background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#020b1c] via-[#041530] to-[#010612]" />

        {/* Top-left ambient cyan/blue light pool */}
        <div
          className="absolute -top-[15%] -left-[10%] w-[70vw] max-w-[500px] h-[70vw] max-h-[500px] rounded-full blur-[100px] opacity-40"
          style={{ background: "radial-gradient(circle, rgba(0,180,255,0.45) 0%, rgba(0,120,255,0.2) 50%, transparent 70%)" }}
        />

        {/* Diagonal soft light ray across bottom-right */}
        <div
          className="absolute -bottom-[20%] -right-[15%] w-[80vw] max-w-[600px] h-[80vw] max-h-[600px] rounded-full blur-[120px] opacity-35"
          style={{ background: "radial-gradient(circle, rgba(0,140,255,0.4) 0%, rgba(0,80,220,0.15) 55%, transparent 70%)" }}
        />

        {/* Subtle curved beam across corner */}
        <div
          className="absolute top-1/4 -right-1/4 w-[500px] h-[300px] -rotate-45 blur-[80px] opacity-25"
          style={{ background: "linear-gradient(90deg, rgba(0,200,255,0.3), transparent)" }}
        />
      </div>

      {/* Main Login Card */}
      <div className="relative z-10 w-full max-w-[340px] xs:max-w-[350px] sm:max-w-[360px]">
        <div className="w-full rounded-[28px] p-6 sm:p-7 bg-[#0b1b36]/35 backdrop-blur-2xl border border-cyan-400/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.5),0_0_22px_0_rgba(0,180,240,0.12),inset_0_1px_1px_0_rgba(255,255,255,0.18)] transition-all">
          {/* Card Header: Title Only */}
          <h1 className="text-2xl font-bold tracking-tight text-white text-center mt-0.5 mb-6">
            Welcome Back
          </h1>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Username Input */}
            <div className="relative flex items-center w-full h-[46px] rounded-full bg-[#0a182e]/55 border border-slate-600/50 hover:border-slate-500/70 focus-within:border-cyan-400/70 focus-within:ring-1 focus-within:ring-cyan-400/40 px-4 transition-all shadow-[inset_0_1px_2px_rgba(0,0,0,0.4)]">
              <User className="w-4 h-4 text-slate-400 shrink-0" strokeWidth={1.8} />
              <input
                id="username"
                type="text"
                autoComplete="username"
                required
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-transparent border-0 outline-none text-sm text-white placeholder:text-slate-400/80 pl-3 pr-1 focus:ring-0 focus:outline-none"
              />
            </div>

            {/* Password Input */}
            <div className="relative flex items-center w-full h-[46px] rounded-full bg-[#0a182e]/55 border border-slate-600/50 hover:border-slate-500/70 focus-within:border-cyan-400/70 focus-within:ring-1 focus-within:ring-cyan-400/40 px-4 transition-all shadow-[inset_0_1px_2px_rgba(0,0,0,0.4)]">
              <Lock className="w-4 h-4 text-slate-400 shrink-0" strokeWidth={1.8} />
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent border-0 outline-none text-sm text-white placeholder:text-slate-400/80 pl-3 pr-1 focus:ring-0 focus:outline-none"
              />
            </div>

            {/* Forgot Password */}
            <div className="flex justify-end pt-0.5">
              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="text-[11.5px] text-[#00b4d8] hover:text-[#38bdf8] transition-colors font-normal focus:outline-none"
              >
                Forgot Password?
              </button>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="mt-4 w-full h-11 rounded-full font-semibold text-white text-sm tracking-wide bg-gradient-to-r from-[#00b8f4] via-[#009ee6] to-[#0070f3] shadow-[0_4px_16px_rgba(0,180,240,0.35)] hover:shadow-[0_6px_22px_rgba(0,180,240,0.5)] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer border-0 disabled:opacity-75 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin text-white" />
                  <span>Logging in...</span>
                </>
              ) : (
                "Login"
              )}
            </button>
          </form>

          {/* Divider: Thin lines + 'or' */}
          <div className="my-5 flex items-center justify-center gap-3">
            <div className="flex-1 h-[1px] bg-slate-700/60" />
            <span className="text-xs text-slate-400 font-normal">or</span>
            <div className="flex-1 h-[1px] bg-slate-700/60" />
          </div>

          {/* Continue with Google */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={googleLoading}
            className="w-full h-11 rounded-full font-medium text-white text-sm bg-[#0a182e]/45 hover:bg-[#0f2444]/65 border border-slate-600/50 hover:border-slate-500/70 active:scale-[0.98] transition-all flex items-center justify-center gap-3 cursor-pointer shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)] disabled:opacity-75"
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
            <span>Continue with Google</span>
          </button>

          {/* Sign Up Link */}
          <div className="mt-6 text-center text-xs text-slate-300 font-normal">
            <span>Don't have an account?</span>
            <Link
              to="/signup"
              className="text-[#00b4d8] hover:text-[#38bdf8] font-medium ml-1.5 transition-colors"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      <Dialog open={forgotOpen} onOpenChange={setForgotOpen}>
        <DialogContent className="max-w-[340px] rounded-2xl bg-[#0b1b36]/90 backdrop-blur-xl border border-cyan-400/25 p-5 text-white shadow-2xl">
          <DialogHeader className="space-y-1.5 text-left">
            <DialogTitle className="text-lg font-bold text-white">Reset Password</DialogTitle>
            <DialogDescription className="text-xs text-slate-300">
              Enter your account email and we'll send you a password recovery link.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSendResetLink} className="space-y-3.5 mt-2">
            <Input
              type="email"
              required
              placeholder="Enter your email"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              className="h-10 rounded-full bg-[#0a182e]/80 border-slate-600/60 text-xs text-white placeholder:text-slate-400 px-4 focus-visible:ring-1 focus-visible:ring-cyan-400"
            />

            <div className="flex gap-2 justify-end pt-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setForgotOpen(false)}
                className="h-8 rounded-full text-xs text-slate-400 hover:text-white hover:bg-white/5"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={resetSending}
                className="h-8 rounded-full text-xs font-semibold px-4 bg-gradient-to-r from-[#00b8f4] to-[#0070f3] text-white shadow-md border-0"
              >
                {resetSending ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : null}
                Send Link
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Login;
