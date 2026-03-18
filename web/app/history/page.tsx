'use client';

import { useEffect, useState } from "react";
import {
  Timestamp,
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  where
} from "firebase/firestore";
import { db } from "../../lib/firebase";
import { useAuth } from "../../components/AuthProvider";

type ThanksEvent = {
  id: string;
  fromUid: string;
  toUid: string;
  createdAt: Timestamp;
  direction: "sent" | "received";
};

export default function HistoryPage() {
  const { user } = useAuth();
  const [events, setEvents] = useState<ThanksEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setEvents([]);
      return;
    }
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const base = collection(db, "thanksEvents");
        const sentQ = query(
          base,
          where("fromUid", "==", user.uid),
          orderBy("createdAt", "desc"),
          limit(25)
        );
        const receivedQ = query(
          base,
          where("toUid", "==", user.uid),
          orderBy("createdAt", "desc"),
          limit(25)
        );
        const [sentSnap, receivedSnap] = await Promise.all([
          getDocs(sentQ),
          getDocs(receivedQ)
        ]);

        const combined: ThanksEvent[] = [];
        sentSnap.forEach((docSnap) => {
          const d = docSnap.data() as any;
          combined.push({
            id: docSnap.id,
            fromUid: d.fromUid,
            toUid: d.toUid,
            createdAt: d.createdAt as Timestamp,
            direction: "sent"
          });
        });
        receivedSnap.forEach((docSnap) => {
          const d = docSnap.data() as any;
          combined.push({
            id: docSnap.id,
            fromUid: d.fromUid,
            toUid: d.toUid,
            createdAt: d.createdAt as Timestamp,
            direction: "received"
          });
        });

        combined.sort(
          (a, b) => b.createdAt.toMillis() - a.createdAt.toMillis()
        );
        setEvents(combined.slice(0, 50));
      } catch (err: any) {
        setError(err?.message ?? "Failed to load history");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  if (!user) {
    return (
      <p className="text-sm text-slate-700">
        You need to be logged in to view history.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">History</h1>
      {loading && <p className="text-sm text-slate-600">Loading...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
      {!loading && events.length === 0 && (
        <p className="text-sm text-slate-600">No events yet.</p>
      )}
      <ul className="space-y-2 text-sm">
        {events.map((ev) => (
          <li
            key={ev.id}
            className="flex justify-between items-center border border-slate-200 rounded-md px-3 py-2 bg-slate-50"
          >
            <div>
              <div className="font-medium">
                {ev.direction === "sent" ? "Sent" : "Received"}
              </div>
              <div className="text-xs text-slate-500">
                {ev.direction === "sent"
                  ? `to ${ev.toUid.slice(0, 6)}…`
                  : `from ${ev.fromUid.slice(0, 6)}…`}
              </div>
            </div>
            <div className="text-xs text-slate-500">
              {ev.createdAt.toDate().toLocaleString()}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

