'use client';

import { FormEvent, useState } from "react";
import { useAuth } from "../../components/AuthProvider";
import { sendThanks } from "../../lib/functions";

export default function SendPage() {
  const { user } = useAuth();
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus(null);
    setError(null);
    if (!code.trim()) {
      setError("Enter a short code");
      return;
    }
    try {
      setLoading(true);
      const res = await sendThanks(code.trim());
      setStatus(`Thanks sent to user ${res.toUid.slice(0, 6)}…`);
      setCode("");
    } catch (err: any) {
      setError(err?.message ?? "Failed to send thanks");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <p className="text-sm text-slate-700">
        You need to be logged in to send thanks.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Send thanks</h1>
      <form onSubmit={onSubmit} className="space-y-3">
        <label className="block text-sm">
          <span className="mb-1 block text-slate-700">Short code</span>
          <input
            className="input"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="e.g. H7K92F"
            maxLength={8}
          />
        </label>
        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? "Sending..." : "Send thanks"}
        </button>
      </form>
      {status && <p className="text-sm text-emerald-700">{status}</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}

