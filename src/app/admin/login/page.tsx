"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail,
  ShieldCheck,
  Lock,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  Eye,
  EyeOff,
} from "lucide-react";

const OTP_LENGTH = 6;
type Step = "email" | "otp" | "password";

function maskEmailClient(email: string): string {
  const cleaned = email.trim().toLowerCase();
  const [local, domain] = cleaned.split("@");
  if (!local || !domain) return "***@***";
  return `${local[0]}***@${domain}`;
}

export default function AdminLoginPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otpDigits, setOtpDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);
  const passwordRef = useRef<HTMLInputElement | null>(null);

  const otpCode = otpDigits.join("");
  const stepNumber = step === "email" ? 1 : step === "otp" ? 2 : 3;

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [cooldown]);

  useEffect(() => {
    if (step === "otp") {
      const t = window.setTimeout(() => otpRefs.current[0]?.focus(), 140);
      return () => window.clearTimeout(t);
    }
    if (step === "password") {
      const t = window.setTimeout(() => passwordRef.current?.focus(), 140);
      return () => window.clearTimeout(t);
    }
  }, [step]);

  const restartFromEmail = (message?: string) => {
    setStep("email");
    setOtpDigits(Array(OTP_LENGTH).fill(""));
    setPassword("");
    setShowPassword(false);
    setInfo("");
    setError(message || "");
  };

  // Step 1: Request 6-digit email OTP
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError("");
    setInfo("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        if (data.retryAfter) setCooldown(data.retryAfter);
        setError(data.error || "Unable to send verification code. Please try again.");
        return;
      }

      setCooldown(data.cooldownSeconds || 45);
      setOtpDigits(Array(OTP_LENGTH).fill(""));
      setStep("otp");
      setInfo(data.message || "If this email is authorized, a code has been sent.");
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // OTP Box handlers
  const handleOtpChange = (index: number, rawValue: string) => {
    const digits = rawValue.replace(/\D/g, "");
    if (!digits) {
      setOtpDigits((prev) => {
        const next = [...prev];
        next[index] = "";
        return next;
      });
      return;
    }

    if (digits.length > 1) {
      const next = [...otpDigits];
      const chars = digits.slice(0, OTP_LENGTH - index).split("");
      chars.forEach((ch, offset) => {
        next[index + offset] = ch;
      });
      setOtpDigits(next);
      const focusIdx = Math.min(OTP_LENGTH - 1, index + chars.length);
      otpRefs.current[focusIdx]?.focus();
      return;
    }

    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = digits[0];
      return next;
    });
    if (index < OTP_LENGTH - 1) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (otpDigits[index]) {
        e.preventDefault();
        setOtpDigits((prev) => {
          const next = [...prev];
          next[index] = "";
          return next;
        });
      } else if (index > 0) {
        e.preventDefault();
        setOtpDigits((prev) => {
          const next = [...prev];
          next[index - 1] = "";
          return next;
        });
        otpRefs.current[index - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      otpRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      e.preventDefault();
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    if (!pasted) return;
    const next = Array(OTP_LENGTH).fill("");
    pasted.split("").forEach((ch, i) => {
      next[i] = ch;
    });
    setOtpDigits(next);
    const focusIdx = Math.min(OTP_LENGTH - 1, pasted.length - 1);
    otpRefs.current[focusIdx]?.focus();
  };

  // Step 2: Verify 6-digit OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || otpCode.length !== OTP_LENGTH) return;
    setError("");
    setInfo("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: otpCode }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        if (data.restart) {
          restartFromEmail(data.error || "Too many incorrect codes. Please start again.");
          return;
        }
        setError(data.error || "Invalid or expired code");
        setOtpDigits(Array(OTP_LENGTH).fill(""));
        window.setTimeout(() => otpRefs.current[0]?.focus(), 50);
        return;
      }

      setPassword("");
      setStep("password");
      setInfo("Code verified. Enter your password to finish signing in.");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // Resend OTP (45s cooldown)
  const handleResendOtp = async () => {
    if (cooldown > 0 || submitting) return;
    setError("");
    setInfo("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/resend-otp", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        if (data.restart) {
          restartFromEmail(data.error || "Session expired. Please start again.");
          return;
        }
        setError(data.error || "Unable to resend code.");
        if (data.retryAfter) setCooldown(data.retryAfter);
        return;
      }
      setOtpDigits(Array(OTP_LENGTH).fill(""));
      setCooldown(data.cooldownSeconds || 45);
      setInfo(data.message || "If this email is authorized, a new code has been sent.");
      window.setTimeout(() => otpRefs.current[0]?.focus(), 50);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // Step 3: Verify Password
  const handleVerifyPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || !password) return;
    setError("");
    setInfo("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/verify-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        if (data.restart) {
          restartFromEmail(data.error || "Too many failed attempts. Please start again.");
          return;
        }
        setError(data.error || "Invalid credentials");
        setPassword("");
        return;
      }

      router.replace(data.redirect || "/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full bg-[#120000]/55 border border-white/15 focus:border-[#ff2a3d] text-white px-4 py-3.5 outline-none transition-colors text-sm placeholder:text-white/30 min-h-[48px]";
  const labelClass =
    "block text-[10px] uppercase tracking-[0.26em] text-[#e8a98a] font-medium mb-2";

  return (
    <div className="min-h-[100svh] theme-ribbon-bg flex items-center justify-center p-4 sm:p-8 relative overflow-hidden">
      <div
        className="absolute inset-0 bg-[#120000]/52 pointer-events-none"
        aria-hidden="true"
      />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-[440px] bg-[#1a0404]/86 backdrop-blur-xl border border-white/14 p-6 sm:p-10 shadow-[0_32px_90px_rgba(0,0,0,0.72)]"
      >
        {/* Centered Studio Logo */}
        <div className="flex flex-col items-center text-center mb-6">
          <Image
            src="/brand/logo-full.webp"
            alt="Weddring Photography"
            width={720}
            height={347}
            priority
            className="w-40 sm:w-44 h-auto object-contain mb-5"
          />
          <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-[#e8a98a]">
            {step === "email" && (
              <>
                <Mail size={12} strokeWidth={1.5} className="text-[#ff2a3d]" />
                <span>Step 1 &bull; Admin Email</span>
              </>
            )}
            {step === "otp" && (
              <>
                <ShieldCheck size={13} strokeWidth={1.5} className="text-[#ff2a3d]" />
                <span>Step 2 &bull; Verify Code</span>
              </>
            )}
            {step === "password" && (
              <>
                <Lock size={12} strokeWidth={1.5} className="text-[#ff2a3d]" />
                <span>Step 3 &bull; Password</span>
              </>
            )}
          </div>
        </div>

        {/* Thin 3-Step Progress Indicator */}
        <div className="mb-7" aria-label={`Step ${stepNumber} of 3`}>
          <div className="h-[2px] w-full bg-white/12 overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-[#d0021b] to-[#ff2a3d]"
              initial={false}
              animate={{ width: `${(stepNumber / 3) * 100}%` }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
          <div className="flex items-center justify-between mt-2 text-[9px] uppercase tracking-[0.22em]">
            <span className={stepNumber >= 1 ? "text-white/85" : "text-white/30"}>Email</span>
            <span className={stepNumber >= 2 ? "text-white/85" : "text-white/30"}>OTP</span>
            <span className={stepNumber >= 3 ? "text-white/85" : "text-white/30"}>Password</span>
          </div>
        </div>

        {/* Error / Info Alerts */}
        {error && (
          <div
            role="alert"
            className="mb-6 p-3.5 bg-[#5a0008]/55 border border-[#ff2a3d]/55 text-xs text-white flex items-start gap-2.5"
          >
            <AlertCircle size={15} className="text-[#ff2a3d] shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {info && !error && (
          <div className="mb-6 p-3.5 bg-white/6 border border-white/15 text-xs text-white/85 leading-relaxed">
            {info}
          </div>
        )}

        <AnimatePresence mode="wait">
          {step === "email" && (
            <motion.form
              key="step-email"
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.28 }}
              onSubmit={handleRequestOtp}
              className="space-y-5"
              autoComplete="on"
            >
              <div>
                <label htmlFor="admin-email" className={labelClass}>
                  Admin Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className={inputClass}
                  autoFocus
                />
              </div>

              <button
                type="submit"
                disabled={submitting || !email.trim()}
                className="btn-luxury-solid w-full mt-2 disabled:opacity-50 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <RefreshCw size={15} className="animate-spin" />
                    <span>Sending code...</span>
                  </>
                ) : (
                  <>
                    <span>Send code</span>
                    <ArrowRight size={15} strokeWidth={1.4} />
                  </>
                )}
              </button>
            </motion.form>
          )}

          {step === "otp" && (
            <motion.form
              key="step-otp"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.28 }}
              onSubmit={handleVerifyOtp}
              className="space-y-6"
            >
              <p className="text-xs text-white/65 text-center leading-relaxed font-light">
                Enter the 6-digit verification code sent to{" "}
                <span className="text-white font-medium">{maskEmailClient(email)}</span>
              </p>

              <div>
                <span className={`${labelClass} text-center`}>
                  6-Digit Code
                </span>
                <div className="grid grid-cols-6 gap-2 sm:gap-2.5 mt-2">
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        otpRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      autoComplete={idx === 0 ? "one-time-code" : "off"}
                      maxLength={idx === 0 ? OTP_LENGTH : 1}
                      aria-label={`Digit ${idx + 1} of ${OTP_LENGTH}`}
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      onPaste={handleOtpPaste}
                      onFocus={(e) => e.target.select()}
                      className="w-full h-12 sm:h-14 bg-[#120000]/65 border border-white/20 focus:border-[#ff2a3d] text-white text-center text-lg sm:text-xl font-medium tabular-nums outline-none transition-colors rounded-none"
                    />
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || otpCode.length !== OTP_LENGTH}
                className="btn-luxury-solid w-full disabled:opacity-50 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <RefreshCw size={15} className="animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <span>Verify code</span>
                    <ArrowRight size={15} strokeWidth={1.4} />
                  </>
                )}
              </button>

              <div className="flex items-center justify-between pt-1 text-[11px] uppercase tracking-[0.2em]">
                <button
                  type="button"
                  onClick={() => restartFromEmail("")}
                  disabled={submitting}
                  className="text-white/55 hover:text-white min-h-[44px] cursor-pointer"
                >
                  &larr; Back
                </button>

                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={cooldown > 0 || submitting}
                  className="text-[#e8a98a] hover:text-white disabled:text-white/35 min-h-[44px] tabular-nums cursor-pointer"
                >
                  {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
                </button>
              </div>
            </motion.form>
          )}

          {step === "password" && (
            <motion.form
              key="step-password"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.28 }}
              onSubmit={handleVerifyPassword}
              className="space-y-5"
            >
              <div>
                <label htmlFor="admin-password" className={labelClass}>
                  Password
                </label>
                <div className="relative">
                  <input
                    ref={passwordRef}
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className={`${inputClass} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-0 top-0 h-full w-12 flex items-center justify-center text-white/55 hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={17} strokeWidth={1.6} /> : <Eye size={17} strokeWidth={1.6} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || !password}
                className="btn-luxury-solid w-full mt-2 disabled:opacity-50 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <RefreshCw size={15} className="animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <span>Login</span>
                )}
              </button>

              <div className="flex items-center justify-start pt-1 text-[11px] uppercase tracking-[0.2em]">
                <button
                  type="button"
                  onClick={() => restartFromEmail("")}
                  disabled={submitting}
                  className="text-white/55 hover:text-white min-h-[44px] cursor-pointer"
                >
                  &larr; Start over
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        <p className="mt-8 pt-6 border-t border-white/10 text-center text-[10px] tracking-[0.22em] uppercase text-white/35">
          Protected Single-Admin Session &bull; 8h Expiry
        </p>
      </motion.div>
    </div>
  );
}
