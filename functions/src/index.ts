import * as admin from "firebase-admin";
import * as crypto from "crypto";
import { onCall, HttpsError } from "firebase-functions/v2/https";
import { logger } from "firebase-functions";

admin.initializeApp();
const db = admin.firestore();

// ===== Config =====
// Pepper should be set via environment variable:
//   KINDEKS_PEPPER="SOME_LONG_SECRET"
// For local emulator and production, configure this in your Functions environment.
function getPepper(): string {
  const pepper = process.env.KINDEKS_PEPPER;
  if (!pepper || pepper.length < 16) {
    throw new Error(
      "KINDEKS_PEPPER is not set (or too short). Set it in env for emulators and in Cloud Functions env for prod."
    );
  }
  return pepper;
}

function nowTs() {
  return admin.firestore.Timestamp.now();
}

function addMinutes(ts: admin.firestore.Timestamp, minutes: number) {
  return admin.firestore.Timestamp.fromMillis(ts.toMillis() + minutes * 60_000);
}

const CODE_TTL_MINUTES = 5;
const MAX_SEND_PER_HOUR = 10;

// Exclude confusing chars: O,0,I,1
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function generateCode(length = 7): string {
  const bytes = crypto.randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) {
    out += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return out;
}

function normalizeCode(input: string): string {
  return input.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
}

function hashCode(code: string, pepper: string): string {
  return crypto.createHash("sha256").update(code + pepper).digest("hex");
}

function hourKey(ts: admin.firestore.Timestamp): string {
  const d = new Date(ts.toMillis());
  const yyyy = d.getUTCFullYear().toString();
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const hh = String(d.getUTCHours()).padStart(2, "0");
  return `${yyyy}${mm}${dd}${hh}`;
}

function requireAuth(uid?: string | null) {
  if (!uid) throw new HttpsError("unauthenticated", "Authentication required.");
}

// ===== Callable Functions =====

export const startReceiverSession = onCall(async (req) => {
  const uid = req.auth?.uid ?? null;
  requireAuth(uid);

  const duration = Number((req.data as any)?.durationMinutes);
  if (![15, 30, 60].includes(duration)) {
    throw new HttpsError(
      "invalid-argument",
      "durationMinutes must be 15, 30, or 60."
    );
  }

  const pepper = getPepper();
  const now = nowTs();
  const sessionExpiresAt = addMinutes(now, duration);

  const code = generateCode(7);
  const codeHash = hashCode(code, pepper);
  const codeExpiresAt = addMinutes(now, CODE_TTL_MINUTES);

  const ref = db.collection("receiverSessions").doc(uid!);

  await ref.set(
    {
      active: true,
      sessionExpiresAt,
      codeHash,
      codeExpiresAt,
      updatedAt: now
    },
    { merge: true }
  );

  // Ensure user doc exists (optional)
  await db
    .collection("users")
    .doc(uid!)
    .set(
      {
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      },
      { merge: true }
    );

  logger.info("startReceiverSession", { uid, duration });

  return {
    code,
    sessionExpiresAt: sessionExpiresAt.toDate().toISOString(),
    codeExpiresAt: codeExpiresAt.toDate().toISOString()
  };
});

export const stopReceiverSession = onCall(async (req) => {
  const uid = req.auth?.uid ?? null;
  requireAuth(uid);

  const now = nowTs();
  const ref = db.collection("receiverSessions").doc(uid!);

  await ref.set(
    {
      active: false,
      codeHash: null,
      codeExpiresAt: null,
      sessionExpiresAt: null,
      updatedAt: now
    },
    { merge: true }
  );

  logger.info("stopReceiverSession", { uid });

  return { ok: true };
});

export const sendThanks = onCall(async (req) => {
  const fromUid = req.auth?.uid ?? null;
  requireAuth(fromUid);

  const raw = String((req.data as any)?.code ?? "");
  const code = normalizeCode(raw);
  if (code.length < 6 || code.length > 10) {
    throw new HttpsError("invalid-argument", "Invalid code format.");
  }

  const pepper = getPepper();
  const now = nowTs();
  const hKey = hourKey(now);

  // Rate limit document: rateLimits/{uid}/hours/{YYYYMMDDHH}
  const rlRef = db
    .collection("rateLimits")
    .doc(fromUid!)
    .collection("hours")
    .doc(hKey);

  const computedHash = hashCode(code, pepper);

  // Find receiver session by codeHash
  const sessionsQuery = db
    .collection("receiverSessions")
    .where("active", "==", true)
    .where("codeHash", "==", computedHash)
    .limit(1);

  const sessionSnap = await sessionsQuery.get();
  if (sessionSnap.empty) {
    throw new HttpsError("not-found", "Code not found or expired.");
  }

  const sessionDoc = sessionSnap.docs[0];
  const toUid = sessionDoc.id;

  if (toUid === fromUid) {
    throw new HttpsError("failed-precondition", "Cannot send thanks to yourself.");
  }

  // Transaction: enforce TTL + one-time use + rate limit + create event
  await db.runTransaction(async (tx) => {
    const sessionRef = db.collection("receiverSessions").doc(toUid);
    const sessionNow = await tx.get(sessionRef);

    if (!sessionNow.exists) {
      throw new HttpsError("not-found", "Receiver session not found.");
    }

    const s = sessionNow.data() as any;

    if (!s.active) {
      throw new HttpsError(
        "failed-precondition",
        "Receiver is not accepting now."
      );
    }

    const sessionExpiresAt: admin.firestore.Timestamp | null =
      s.sessionExpiresAt ?? null;
    const codeExpiresAt: admin.firestore.Timestamp | null =
      s.codeExpiresAt ?? null;
    const currentHash: string | null = s.codeHash ?? null;

    if (!sessionExpiresAt || sessionExpiresAt.toMillis() <= now.toMillis()) {
      throw new HttpsError("failed-precondition", "Receiver session expired.");
    }
    if (!codeExpiresAt || codeExpiresAt.toMillis() <= now.toMillis()) {
      throw new HttpsError("failed-precondition", "Code expired.");
    }
    if (!currentHash || currentHash !== computedHash) {
      throw new HttpsError(
        "failed-precondition",
        "Code already used or rotated."
      );
    }

    // Rate limit
    const rlSnap = await tx.get(rlRef);
    const prev = rlSnap.exists ? Number((rlSnap.data() as any).count ?? 0) : 0;
    if (prev >= MAX_SEND_PER_HOUR) {
      throw new HttpsError("resource-exhausted", "Rate limit exceeded.");
    }

    tx.set(
      rlRef,
      {
        count: prev + 1,
        updatedAt: now
      },
      { merge: true }
    );

    // One-time use: invalidate codeHash immediately
    tx.set(
      sessionRef,
      {
        codeHash: null,
        codeExpiresAt: null,
        updatedAt: now
      },
      { merge: true }
    );

    // Create thanks event
    const eventRef = db.collection("thanksEvents").doc();
    tx.set(eventRef, {
      fromUid,
      toUid,
      createdAt: now
    });

    // Update receiver state
    const stateRef = db.collection("userState").doc(toUid);
    tx.set(
      stateRef,
      {
        hasNewThanks: true,
        lastReceivedAt: now
      },
      { merge: true }
    );
  });

  logger.info("sendThanks", { fromUid, toUid });

  return { ok: true, toUid };
});

