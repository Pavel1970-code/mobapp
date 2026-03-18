'use client';

import { useEffect, useState } from "react";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../components/AuthProvider";

type UserState = {
  hasNewThanks?: boolean;
  lastReceivedAt?: { seconds: number; nanoseconds: number } | null;
};

export default function HomePage() {
  const { user, loading } = useAuth();
  const [state, setState] = useState<UserState | null>(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!user) {
      setState(null);
      return;
    }
    const ref = doc(db, "userState", user.uid);
    const unsub = onSnapshot(ref, (snap) => {
      setState((snap.data() as UserState) ?? {});
    });
    return () => unsub();
  }, [user]);

  const clearNewThanks = async () => {
    if (!user) return;
    try {
      setUpdating(true);
      const ref = doc(db, "userState", user.uid);
      await setDoc(
        ref,
        {
          hasNewThanks: false
        },
        { merge: true }
      );
    } finally {
      setUpdating(false);
    }
  };

  let content: JSX.Element;

  if (loading) {
    content = <p className="text-sm text-slate-600">Loading...</p>;
  } else if (!user) {
    content = (
      <p className="text-sm text-slate-700">
        You are not signed in. Use the Login link above.
      </p>
    );
  } else {
    const hasNew = state?.hasNewThanks ?? false;
    const statusText = hasNew ? "Received thanks" : "Silence";

    content = (
      <div className="space-y-4">
        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
          <div className="text-xs text-slate-500">Current status</div>
          <div className="mt-1 text-lg font-semibold">{statusText}</div>
          {hasNew && (
            <button
              className="btn-secondary mt-3"
              onClick={clearNewThanks}
              disabled={updating}
            >
              {updating ? "Updating..." : "Clear"}
            </button>
          )}
        </div>
        <p className="text-xs text-slate-600">
          Use Receive to start accepting thanks with a short code. Use Send to
          send a thank you to someone&apos;s active code.
        </p>
      </div>
    );
  }

  return content;
}

