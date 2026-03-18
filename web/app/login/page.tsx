'use client';

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { sendMagicLink, completeMagicLinkSignIn } from "../../lib/auth";
import { useAuth } from "../../components/AuthProvider";

export default function LoginPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    completeMagicLinkSignIn().catch(() => {
      // ignore
    });
  }, []);

  useEffect(() => {
    if (!loading && user) {
      router.replace("/");
    }
  }, [loading, user, router]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatus(null);
    if (!email) {
      setError("Please enter email");
      return;
    }
    try {
      setSubmitting(true);
      await sendMagicLink(email);
      setStatus("Magic link sent. Check your email.");
    } catch (err: any) {
      setError(err?.message ?? "Failed to send magic link");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Login</h1>
      <p className="text-sm text-slate-600">
        Sign in with a one-time magic link to your email.
      </p>
      <form onSubmit={onSubmit} className="space-y-3">
        <label className="block text-sm">
          <span className="mb-1 block text-slate-700">Email</span>
          <input
            type="email"
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </label>
        <button type="submit" className="btn-primary w-full" disabled={submitting}>
          {submitting ? "Sending..." : "Send magic link"}
        </button>
      </form>
      {status && <p className="text-sm text-emerald-700">{status}</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}

