import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import {
  changeCurrentUserPassword,
  checkPasswordResetCode,
  completePasswordReset,
  mapFirebaseAuthError,
} from '../lib/firebase';
import { validatePasswordStrength } from '../utils/security';
import type { RouteId } from '../types/cybershield';
import { GlassCard } from '../components/CyberUI';

interface ResetPasswordPageProps {
  resetCode: string;
  isSignedIn: boolean;
  isPasswordUser: boolean;
  onNavigate: (route: RouteId) => void;
  onClearResetCode: () => void;
}

export function ResetPasswordPage({
  resetCode,
  isSignedIn,
  isPasswordUser,
  onNavigate,
  onClearResetCode,
}: ResetPasswordPageProps) {
  const [manualCode, setManualCode] = useState(resetCode);
  const [verifiedEmail, setVerifiedEmail] = useState<string | null>(null);
  const [verifyingCode, setVerifyingCode] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const activeCode = (resetCode || manualCode).trim();
  const isChangeMode = !resetCode && isSignedIn && isPasswordUser;

  const strength = useMemo(() => validatePasswordStrength(newPassword), [newPassword]);

  useEffect(() => {
    setManualCode(resetCode);
    if (!resetCode) {
      setVerifiedEmail(null);
      return;
    }

    let cancelled = false;
    setVerifyingCode(true);
    setError(null);

    checkPasswordResetCode(resetCode)
      .then((email) => {
        if (!cancelled) setVerifiedEmail(email);
      })
      .catch((err) => {
        if (!cancelled) {
          setVerifiedEmail(null);
          setError(mapFirebaseAuthError(err));
        }
      })
      .finally(() => {
        if (!cancelled) setVerifyingCode(false);
      });

    return () => {
      cancelled = true;
    };
  }, [resetCode]);

  const handleVerifyManualCode = async () => {
    if (!manualCode.trim()) {
      setError('Please paste the reset code from your email.');
      return;
    }
    setError(null);
    setVerifyingCode(true);
    try {
      const email = await checkPasswordResetCode(manualCode);
      setVerifiedEmail(email);
    } catch (err) {
      setVerifiedEmail(null);
      setError(mapFirebaseAuthError(err));
    } finally {
      setVerifyingCode(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!activeCode) {
      setError('Please provide a valid password reset code.');
      return;
    }
    if (!strength.valid) {
      setError('Password must be at least 8 characters and include uppercase, lowercase, and a number.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirm password do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await completePasswordReset(activeCode, newPassword);
      onClearResetCode();
      setSuccessMessage('Your password has been reset. You can now sign in with your new password.');
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!currentPassword) {
      setError('Please enter your current password.');
      return;
    }
    if (!strength.valid) {
      setError('New password must be at least 8 characters and include uppercase, lowercase, and a number.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirm password do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await changeCurrentUserPassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setSuccessMessage('Your password has been updated successfully.');
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const barColors = ['bg-[#8B332E]', 'bg-[#B58A62]', 'bg-[var(--cs-bronze)]', 'bg-[var(--cs-sage)]'];

  const renderStrengthMeter = () =>
    newPassword.length > 0 ? (
      <div className="space-y-2 pt-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-[var(--cs-muted)]">Password strength</span>
          <span
            className={`font-medium ${
              strength.score >= 4
                ? 'text-[var(--cs-sage-deep)]'
                : strength.score === 3
                ? 'text-[var(--cs-bronze-deep)]'
                : strength.score === 2
                ? 'text-[var(--cs-bronze-deep)]'
                : 'text-[var(--cs-danger)]'
            }`}
          >
            {strength.label}
          </span>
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
        <div className="grid grid-cols-2 gap-1 text-[11px]">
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
    ) : null;

  return (
    <div className="mx-auto max-w-md py-6 pb-16">
      <div className="mb-6 space-y-2 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg border border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] text-[var(--cs-bronze-deep)]">
          <ShieldCheck className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--cs-ink)] sm:text-3xl">
          {isChangeMode ? 'Change password' : 'Reset password'}
        </h1>
        <p className="text-sm text-[var(--cs-muted)]">
          {isChangeMode
            ? 'Update your account password after confirming your current one.'
            : 'Choose a strong new password to regain access to your CyberShield account.'}
        </p>
      </div>

      <GlassCard className="p-6 sm:p-7 space-y-5">
        {successMessage ? (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] p-4 text-sm text-[var(--cs-sage-deep)]">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--cs-sage-deep)]" aria-hidden="true" />
              <p className="text-xs leading-relaxed text-[var(--cs-sage-deep)]">{successMessage}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(isSignedIn ? 'profile' : 'login')}
              className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[var(--cs-ink)] px-4 py-2.5 text-sm font-semibold text-[var(--cs-bg)] hover:opacity-90 whitespace-nowrap shrink-0"
            >
              {isSignedIn ? 'Back to Profile' : 'Go to Sign In'}
            </button>
          </div>
        ) : !resetCode && isSignedIn && !isPasswordUser ? (
          <div className="space-y-4 text-center">
            <p className="text-sm leading-relaxed text-[var(--cs-muted)]">
              Your account is signed in using Google Sign-In, so your password is managed securely through your Google account settings.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-4 py-2 text-xs font-semibold text-[var(--cs-ink)] hover:bg-[var(--cs-surface)] whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Profile
            </button>
          </div>
        ) : isChangeMode ? (
          <form onSubmit={handleChangePasswordSubmit} noValidate className="space-y-4">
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
              <label htmlFor="current-password" className="block text-xs font-medium text-[var(--cs-ink)]">
                Current Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--cs-muted)]" aria-hidden="true" />
                <input
                  id="current-password"
                  type={showCurrent ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter your current password"
                  className="w-full rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] py-2.5 pl-10 pr-11 text-sm text-[var(--cs-ink)] placeholder:text-[var(--cs-muted-subtle)] focus:border-[var(--cs-bronze)] focus:outline-none"
                />
                <button
                  type="button"
                  aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                  onClick={() => setShowCurrent((p) => !p)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[var(--cs-muted)] hover:bg-[var(--cs-surface)] hover:text-[var(--cs-ink)]"
                >
                  {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="change-new-password" className="block text-xs font-medium text-[var(--cs-ink)]">
                New Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--cs-muted)]" aria-hidden="true" />
                <input
                  id="change-new-password"
                  type={showNew ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Create a new strong password"
                  className="w-full rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] py-2.5 pl-10 pr-11 text-sm text-[var(--cs-ink)] placeholder:text-[var(--cs-muted-subtle)] focus:border-[var(--cs-bronze)] focus:outline-none"
                />
                <button
                  type="button"
                  aria-label={showNew ? 'Hide new password' : 'Show new password'}
                  onClick={() => setShowNew((p) => !p)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[var(--cs-muted)] hover:bg-[var(--cs-surface)] hover:text-[var(--cs-ink)]"
                >
                  {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {renderStrengthMeter()}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="change-confirm-password" className="block text-xs font-medium text-[var(--cs-ink)]">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--cs-muted)]" aria-hidden="true" />
                <input
                  id="change-confirm-password"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your new password"
                  className="w-full rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] py-2.5 pl-10 pr-11 text-sm text-[var(--cs-ink)] placeholder:text-[var(--cs-muted-subtle)] focus:border-[var(--cs-bronze)] focus:outline-none"
                />
                <button
                  type="button"
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  onClick={() => setShowConfirm((p) => !p)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[var(--cs-muted)] hover:bg-[var(--cs-surface)] hover:text-[var(--cs-ink)]"
                >
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--cs-ink)] px-4 py-2.5 text-sm font-semibold text-[var(--cs-bg)] hover:opacity-90 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Updating Password...
                </>
              ) : (
                <span>Update Password</span>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetSubmit} noValidate className="space-y-4">
            {verifyingCode && (
              <div className="flex items-center gap-2 rounded-xl border border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] p-3 text-xs text-[var(--cs-bronze-deep)]">
                <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
                <span>Verifying reset link...</span>
              </div>
            )}

            {verifiedEmail && (
              <div className="rounded-xl border border-[var(--cs-sage-deep)]/40 bg-[var(--cs-sage-soft)] p-3 text-xs text-[var(--cs-sage-deep)]">
                Resetting password for <span className="font-semibold text-[var(--cs-ink)]">{verifiedEmail}</span>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-[var(--cs-danger)]/45 bg-[var(--cs-danger-soft)] p-3.5 text-xs leading-relaxed text-[var(--cs-danger)]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--cs-danger)]" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {!resetCode && (
              <div className="space-y-1.5">
                <label htmlFor="reset-code-input" className="block text-xs font-medium text-[var(--cs-ink)]">
                  Reset Code
                </label>
                <div className="flex gap-2">
                  <input
                    id="reset-code-input"
                    type="text"
                    value={manualCode}
                    onChange={(e) => setManualCode(e.target.value)}
                    placeholder="Paste code from reset email"
                    className="min-w-0 flex-1 rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] px-3.5 py-2.5 text-sm text-[var(--cs-ink)] placeholder:text-[var(--cs-muted-subtle)] focus:border-[var(--cs-bronze)] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleVerifyManualCode}
                    disabled={verifyingCode}
                    className="rounded-xl border border-[var(--cs-bronze)] bg-[var(--cs-bronze-soft)] px-3.5 py-2 text-xs font-semibold text-[var(--cs-bronze-deep)] hover:bg-[var(--cs-bronze-soft)] disabled:opacity-60 whitespace-nowrap shrink-0"
                  >
                    Verify
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="reset-new-password" className="block text-xs font-medium text-[var(--cs-ink)]">
                New Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--cs-muted)]" aria-hidden="true" />
                <input
                  id="reset-new-password"
                  type={showNew ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Create a new strong password"
                  className="w-full rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] py-2.5 pl-10 pr-11 text-sm text-[var(--cs-ink)] placeholder:text-[var(--cs-muted-subtle)] focus:border-[var(--cs-bronze)] focus:outline-none"
                />
                <button
                  type="button"
                  aria-label={showNew ? 'Hide new password' : 'Show new password'}
                  onClick={() => setShowNew((p) => !p)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[var(--cs-muted)] hover:bg-[var(--cs-surface)] hover:text-[var(--cs-ink)]"
                >
                  {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {renderStrengthMeter()}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reset-confirm-password" className="block text-xs font-medium text-[var(--cs-ink)]">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--cs-muted)]" aria-hidden="true" />
                <input
                  id="reset-confirm-password"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your new password"
                  className="w-full rounded-xl border border-[var(--cs-border)] bg-[var(--cs-surface)] py-2.5 pl-10 pr-11 text-sm text-[var(--cs-ink)] placeholder:text-[var(--cs-muted-subtle)] focus:border-[var(--cs-bronze)] focus:outline-none"
                />
                <button
                  type="button"
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  onClick={() => setShowConfirm((p) => !p)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[var(--cs-muted)] hover:bg-[var(--cs-surface)] hover:text-[var(--cs-ink)]"
                >
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || verifyingCode}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--cs-ink)] px-4 py-2.5 text-sm font-semibold text-[var(--cs-bg)] hover:opacity-90 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Resetting Password...
                </>
              ) : (
                <span>Reset Password</span>
              )}
            </button>
          </form>
        )}

        <div className="flex items-center justify-between border-t border-[var(--cs-border)] pt-4 text-xs text-[var(--cs-muted)]">
          <button
            type="button"
            onClick={() => onNavigate(isSignedIn ? 'profile' : 'login')}
            className="inline-flex items-center gap-1 font-medium text-[var(--cs-muted)] hover:text-[var(--cs-ink)] whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            {isSignedIn ? 'Back to Profile' : 'Back to Sign In'}
          </button>
          {!isChangeMode && !successMessage && (
            <button
              type="button"
              onClick={() => onNavigate('forgot-password')}
              className="font-medium text-[var(--cs-bronze-deep)] hover:text-[var(--cs-bronze-deep)] whitespace-nowrap shrink-0"
            >
              Request new link
            </button>
          )}
        </div>
      </GlassCard>
    </div>
  );
}
