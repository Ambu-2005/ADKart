import { useState } from 'react';
import { ArrowLeft, CheckCircle2, KeyRound, Mail } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { authApi } from '../api/services.js';
import { Logo } from '../components/common/Logo.jsx';

export function ForgotPasswordPage() {
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await authApi.forgotPassword({ email });
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to process request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-10">
      <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <div className="flex justify-center mb-5">
          <Logo variant="login" showTagline />
        </div>

        <h1 className="text-xl font-extrabold text-adkart-navy text-center">Reset your password</h1>
        <p className="text-xs text-adkart-muted text-center mt-1">
          Enter the email linked to your ADKart account to receive a password reset link.
        </p>

        {result ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-3 text-emerald-900 text-xs sm:text-sm">
              <CheckCircle2 size={18} className="text-emerald-600 shrink-0 mt-0.5" />
              <p>{result.message}</p>
            </div>

            {result.devResetPath && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 space-y-2.5 text-xs text-amber-900">
                <p className="font-bold">Development Mode Preview (no SMTP configured):</p>
                <p>Use the button below to open your reset link directly:</p>
                <Link
                  to={result.devResetPath}
                  className="inline-flex items-center gap-1.5 bg-adkart-orange hover:bg-adkart-orange-hover text-white font-bold px-4 py-2 rounded-lg text-xs transition"
                >
                  <KeyRound size={14} /> Open Reset Password Page
                </Link>
              </div>
            )}

            <Link
              to="/login"
              className="block text-center text-sm font-semibold text-adkart-navy hover:text-adkart-orange pt-2"
            >
              Return to Sign In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-adkart-ink mb-1">
                Email address
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-adkart-orange"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700 font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-adkart-orange hover:bg-adkart-orange-hover text-white font-bold py-2.5 rounded-lg text-sm transition disabled:opacity-60"
            >
              {submitting ? 'Generating Reset Link...' : 'Send Reset Link'}
            </button>
          </form>
        )}

        <div className="mt-6 pt-5 border-t border-slate-100 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-adkart-muted hover:text-adkart-navy"
          >
            <ArrowLeft size={14} /> Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
