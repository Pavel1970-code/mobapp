'use client';

import { useEffect, useMemo, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { useAuth } from "../../components/AuthProvider";
import {
  startReceiverSession,
  stopReceiverSession
} from "../../lib/functions";

type ReceiverSession = {
  active?: boolean;
  sessionExpiresAt?: { seconds: number; nanoseconds: number };
  codeExpiresAt?: { seconds: number; nanoseconds: number };
};

type Duration = 15 | 30 | 60;

export default function ReceivePage() {
  const { user } = useAuth();
  const [session, setSession] = useState<ReceiverSession | null>(null);
  const [duration, setDuration] = useState<Duration>(15);
  const [code, setCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setSession(null);
      return;
    }
    const ref = doc(db, "receiverSessions", user.uid);
    const unsub = onSnapshot(ref, (snap) => {
      setSession((snap.data() as ReceiverSession) ?? {});
    });
    return () => unsub();
  }, [user]);

  const isActive = !!session?.active;

  const sessionRemainingMs = useMemo(() => {
    if (!session?.sessionExpiresAt) return null;
    const expires = session.sessionExpiresAt.seconds * 1000;
    return Math.max(0, expires - Date.now());
  }, [session?.sessionExpiresAt]);

  const codeRemainingMs = useMemo(() => {
    if (!session?.codeExpiresAt) return null;
    const expires = session.codeExpiresAt.seconds * 1000;
    return Math.max(0, expires - Date.now());
  }, [session?.codeExpiresAt]);

  useEffect(() => {
    const id = window.setInterval(() => {
      // trigger memo recompute
      setSession((prev) => (prev ? { ...prev } : prev));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const formatMs = (ms: number | null) => {
    if (ms == null) return "-";
    const totalSec = Math.floor(ms / 1000);
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${m}m ${s.toString().padStart(2, "0")}s`;
  };

  const handleStart = async () => {
    if (!user) return;
    setError(null);
    try {
      setLoading(true);
      const res = await startReceiverSession(duration);
      setCode(res.code);
    } catch (err: any) {
      setError(err?.message ?? "Failed to start session");
    } finally {
      setLoading(false);
    }
  };

  const handleStop = async () => {
    if (!user) return;
    setError(null);
    try {
      setLoading(true);
      await stopReceiverSession();
      setCode(null);
    } catch (err: any) {
      setError(err?.message ?? "Failed to stop session");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // ignore
    }
  };

  if (!user) {
    return (
      <p className="text-sm text-slate-700">
        You need to be logged in to receive thanks.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Receive thanks</h1>
      <div className="space-y-3">
        <div className="text-sm">
          <div className="text-slate-700 mb-1">Duration</div>
          <div className="flex gap-2">
            {[15, 30, 60].map((d) => (
              <button
                key={d}
                type="button"
                className={`px-3 py-1 rounded-md border text-sm ${
                  duration === d
                    ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                    : "border-slate-200 bg-slate-50 text-slate-700"
                }`}
                onClick={() => setDuration(d as Duration)}
              >
                {d} min
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-2">
          {isActive ? (
            <button
              type="button"
              className="btn-secondary flex-1"
              onClick={handleStop}
              disabled={loading}
            >
              {loading ? "Stopping..." : "Stop accepting"}
            </button>
          ) : (
            <button
              type="button"
              className="btn-primary flex-1"
              onClick={handleStart}
              disabled={loading}
            >
              {loading ? "Starting..." : "Start accepting"}
            </button>
          )}
        </div>
        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">Session</span>
            <span className="text-xs font-mono">
              {formatMs(sessionRemainingMs)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">Code TTL</span>
            <span className="text-xs font-mono">
              {formatMs(codeRemainingMs)}
            </span>
          </div>
          <div className="mt-2">
            <div className="text-xs text-slate-500 mb-1">Your short code</div>
            <div className="flex items-center gap-2">
              <div className="flex-1 px-3 py-2 rounded-md bg-white border border-slate-200 font-mono text-lg tracking-[0.3em] text-center">
                {code ?? "------"}
              </div>
              <button
                type="button"
                className="btn-secondary"
                onClick={handleCopy}
                disabled={!code}
              >
                Copy
              </button>
            </div>
          </div>
        </div>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}

