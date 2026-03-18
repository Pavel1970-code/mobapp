'use client';

import { useEffect, useState } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../../lib/firebase";
import { useAuth } from "../../components/AuthProvider";

type UserSettings = {
  settings?: {
    silenceMode?: boolean;
  };
};

export default function SettingsPage() {
  const { user } = useAuth();
  const [silenceMode, setSilenceMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      setLoading(true);
      try {
        const ref = doc(db, "users", user.uid);
        const snap = await getDoc(ref);
        const data = snap.data() as UserSettings | undefined;
        if (data?.settings?.silenceMode != null) {
          setSilenceMode(!!data.settings.silenceMode);
        }
      } catch (err: any) {
        setError(err?.message ?? "Failed to load settings");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  const save = async () => {
    if (!user) return;
    setSaving(true);
    setError(null);
    try {
      const ref = doc(db, "users", user.uid);
      await setDoc(
        ref,
        {
          settings: {
            silenceMode
          }
        },
        { merge: true }
      );
    } catch (err: any) {
      setError(err?.message ?? "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <p className="text-sm text-slate-700">
        You need to be logged in to view settings.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">Settings</h1>
      {loading && <p className="text-sm text-slate-600">Loading...</p>}
      <div className="space-y-3">
        <label className="flex items-center justify-between gap-2 text-sm">
          <span className="text-slate-800">Silence mode</span>
          <input
            type="checkbox"
            checked={silenceMode}
            onChange={(e) => setSilenceMode(e.target.checked)}
          />
        </label>
        <button className="btn-primary" type="button" onClick={save} disabled={saving}>
          {saving ? "Saving..." : "Save"}
        </button>
      </div>
      <div className="border-t border-slate-200 pt-3 mt-2">
        <h2 className="text-sm font-semibold mb-1">Widget selection</h2>
        <p className="text-xs text-slate-600">
          Widgets and OS integrations are not implemented in Stage 1. This is a
          placeholder for future options.
        </p>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}

