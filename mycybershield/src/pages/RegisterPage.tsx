import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Shield,
  User as UserIcon,
} from 'lucide-react';
import { mapFirebaseAuthError, registerWithEmailAccount } from '../lib/firebase';
import { validatePasswordStrength, validateRegistrationInput } from '../utils/security';
import type { RouteId } from '../types/cybershield';
import { GlassCard } from '../components/CyberUI';

interface RegisterPageProps {
  onNavigate: (route: RouteId) => void;
  onAuthSuccess: () => void;
  onGoogleSignIn: () => Promise<boolean>;
}

export function RegisterPage({
  onNavigate,
  onAuthSuccess,
  onGoogleSignIn,
}: RegisterPageProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const strength = useMemo(() => validatePasswordStrength(password), [password]);

  const barColors = [
    'bg-[#8B332E]',
    'bg-[#B58A62]',
    'bg-[var(--cs-bronze)]',
    'bg-[var(--cs-sage)]',
  ];
  const strengthTextColor =
    strength.score >= 4
      ? 'text-[var(--cs-sage-deep)]'
      : strength.score === 3
      ? 'text-[var(--cs-bronze-deep)]'
      : strength.score === 2
      ? 'text-[var(--cs-bronze-deep)]'
      : 'text-[var(--cs-danger)]';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateRegistrationInput({
      fullName,
      email,
      password,
      confirmPassword,
    });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors([]);
    setSubmitting(true);
    try {
      await registerWithEmailAccount(fullName, email, password);
      onAuthSuccess();
    } catch (err) {
      setErrors([mapFirebaseAuthError(err)]);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setErrors([]);
    setGoogleBusy(true);
    try {
      const ok = await onGoogleSignIn();
      if (ok) {
        onAuthSuccess();
      }
    } catch (err) {
      setErrors([mapFirebaseAuthError(err)]);
    } finally {
      setGoogleBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-6 pb-16">
      <div className="mb-6 space-y-2 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-[#171A19] text-[#F4F0E8] shadow-sm">
          <Shield className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[var(--cs-ink)] sm:text-3xl">
          Create your account
        </h1>
        <p className="text-sm text-[var(--cs-muted)]">
          Save your quiz scores, bookmarks, learning progress, and earned badges across devices.
        </p>
      </div>

      <GlassCard className="p-6 sm:p-7 space-y-5">
        {errors.length > 0 && (
          <div
            role="alert"
            className="space-y-1.5 rounded-xl border border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)] p-3.5 text-xs leading-relaxed text-[var(--cs-danger)]"
          >
            {errors.map((err) => (
              <div key={err} className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--cs-danger)]" aria-hidden="true" />
                <span>{err}</span>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="register-name" className="block text-xs font-medium text-[var(--cs-ink)]">
              Full Name
            </label>
            <div className="relative">
              <UserIcon
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--cs-muted)]"
                aria-hidden="true"
              />
              <input
                id="register-name"
                type="text"
                autoComplete="name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Asha Verma"
                className="w-full rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] py-2.5 pl-10 pr-4 text-sm text-[var(--cs-ink)] placeholder:text-[var(--cs-muted-subtle)] focus:border-[var(--cs-bronze)] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="register-email" className="block text-xs font-medium text-[var(--cs-ink)]">
              Email Address
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--cs-muted)]"
                aria-hidden="true"
              />
              <input
                id="register-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] py-2.5 pl-10 pr-4 text-sm text-[var(--cs-ink)] placeholder:text-[var(--cs-muted-subtle)] focus:border-[var(--cs-bronze)] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="register-password" className="block text-xs font-medium text-[var(--cs-ink)]">
              Password
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--cs-muted)]"
                aria-hidden="true"
              />
              <input
                id="register-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a strong password"
                className="w-full rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] py-2.5 pl-10 pr-11 text-sm text-[var(--cs-ink)] placeholder:text-[var(--cs-muted-subtle)] focus:border-[var(--cs-bronze)] focus:outline-none"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[var(--cs-muted)] hover:bg-[var(--cs-surface)] hover:text-[var(--cs-ink)]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>

            {password.length > 0 && (
              <div className="space-y-2 pt-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[var(--cs-muted)]">Password strength</span>
                  <span className={`font-medium ${strengthTextColor}`}>{strength.label}</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
                  {[0, 1, 2, 3].map((idx) => (
                    <div
                      key={idx}
                      className={`h-1.5 rounded-full transition-colors ${
                        idx < strength.score ? barColors[strength.score - 1] : 'bg-[var(--cs-surface-hover)]'
                      }`}
                    />
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-1 text-[11px] text-[var(--cs-muted)]">
                  {[
                    { ok: strength.checks.minLength, text: '8+ characters' },
                    { ok: strength.checks.hasUpper, text: 'Uppercase letter' },
                    { ok: strength.checks.hasLower, text: 'Lowercase letter' },
                    { ok: strength.checks.hasNumber, text: 'At least one number' },
                  ].map((item) => (
                    <span
                      key={item.text}
                      className={`inline-flex items-center gap-1 ${
                        item.ok ? 'text-[var(--cs-sage-deep)]' : 'text-[var(--cs-muted-subtle)]'
                      }`}
                    >
                      <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                      {item.text}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="register-confirm" className="block text-xs font-medium text-[var(--cs-ink)]">
              Confirm Password
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--cs-muted)]"
                aria-hidden="true"
              />
              <input
                id="register-confirm"
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="w-full rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] py-2.5 pl-10 pr-11 text-sm text-[var(--cs-ink)] placeholder:text-[var(--cs-muted-subtle)] focus:border-[var(--cs-bronze)] focus:outline-none"
              />
              <button
                type="button"
                aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                aria-pressed={showConfirm}
                onClick={() => setShowConfirm((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[var(--cs-muted)] hover:bg-[var(--cs-surface)] hover:text-[var(--cs-ink)]"
              >
                {showConfirm ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || googleBusy}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--cs-ink)] px-4 py-2.5 text-sm font-semibold text-[var(--cs-bg)] transition-colors hover:opacity-90 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Creating Account...
              </>
            ) : (
              <>
                <span>Create Account</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
        </form>

        <div className="relative py-1">
          <div className="absolute inset-0 flex items-center" aria-hidden="true">
            <div className="w-full border-t border-[var(--cs-border)]" />
          </div>
          <div className="relative flex justify-center text-[11px] uppercase tracking-wider text-[var(--cs-muted)]">
            <span className="bg-[var(--cs-paper)] px-3">or continue with</span>
          </div>
        </div>

        <button
          type="button"
          disabled={submitting || googleBusy}
          onClick={handleGoogle}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-4 py-2.5 text-sm font-medium text-[var(--cs-ink)] transition-colors hover:bg-[var(--cs-surface)] disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          {googleBusy ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
              />
            </svg>
          )}
          <span>Sign up with Google</span>
        </button>

        <p className="text-center text-xs text-[var(--cs-muted)]">
          Already have an account?{' '}
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="font-semibold text-[var(--cs-bronze-deep)] hover:text-[var(--cs-bronze-deep)] whitespace-nowrap shrink-0"
          >
            Sign in
          </button>
        </p>
      </GlassCard>

      <p className="mt-4 text-center text-[11px] leading-relaxed text-[var(--cs-muted-subtle)]">
        Choose a unique password you do not use for banking or email. We never store your plain-text password.
      </p>
    </div>
  );
}
