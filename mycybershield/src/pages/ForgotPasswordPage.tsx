import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Loader2,
  Mail,
} from 'lucide-react';
import { mapFirebaseAuthError, requestPasswordResetEmail } from '../lib/firebase';
import { validateEmailAddress } from '../utils/security';
import type { RouteId } from '../types/cybershield';
import { GlassCard } from '../components/CyberUI';

interface ForgotPasswordPageProps {
  onNavigate: (route: RouteId) => void;
}

export function ForgotPasswordPage({ onNavigate }: ForgotPasswordPageProps) {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateEmailAddress(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      await requestPasswordResetEmail(email);
      setSent(true);
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-6 pb-16">
      <div className="mb-6 space-y-2 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg border border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)]">
          <KeyRound className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--cs-ink)] sm:text-3xl">
          Forgot your password?
        </h1>
        <p className="text-sm text-[var(--cs-muted)]">
          Enter your email address and we will send you a secure link to reset your password.
        </p>
      </div>

      <GlassCard className="p-6 sm:p-7 space-y-5">
        {sent ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] p-4 text-sm text-[var(--cs-sage-deep)]">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--cs-sage-deep)]" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-semibold text-[var(--cs-ink)]">Check your inbox</p>
                <p className="text-xs leading-relaxed text-[var(--cs-sage-deep)]">
                  If an account is registered for <span className="font-medium text-[var(--cs-ink)]">{email.trim()}</span>, a password reset link has been sent. Please also check your spam or junk folder.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('reset-password')}
                className="inline-flex min-h-10 w-full items-center justify-center rounded-xl border border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] px-4 py-2 text-xs font-semibold text-[var(--cs-bronze-deep)] hover:bg-[var(--cs-bronze-soft)] whitespace-nowrap shrink-0"
              >
                Already have a reset code?
              </button>
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--cs-ink)] px-4 py-2 text-xs font-semibold text-[var(--cs-bg)] hover:opacity-90 whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Back to Sign In
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)] p-3.5 text-xs leading-relaxed text-[var(--cs-danger)]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cs-danger)]" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="forgot-email" className="block text-xs font-medium text-[var(--cs-ink)]">
                Email Address
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--cs-muted)]"
                  aria-hidden="true"
                />
                <input
                  id="forgot-email"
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

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--cs-ink)] px-4 py-2.5 text-sm font-semibold text-[var(--cs-bg)] transition-colors hover:opacity-90 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Sending Reset Link...
                </>
              ) : (
                <span>Send Reset Link</span>
              )}
            </button>
          </form>
        )}

        <div className="flex items-center justify-between border-t border-[var(--cs-border)] pt-4 text-xs text-[var(--cs-muted)]">
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="inline-flex items-center gap-1 font-medium text-[var(--cs-muted)] hover:text-[var(--cs-ink)] whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Sign In
          </button>
          {!sent && (
            <button
              type="button"
              onClick={() => onNavigate('reset-password')}
              className="font-medium text-[var(--cs-bronze-deep)] hover:text-[var(--cs-bronze-deep)] whitespace-nowrap shrink-0"
            >
              Enter reset code
            </button>
          )}
        </div>
      </GlassCard>
    </div>
  );
}
