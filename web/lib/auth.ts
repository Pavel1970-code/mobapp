'use client';

import {
  sendSignInLinkToEmail,
  isSignInWithEmailLink,
  signInWithEmailLink,
  type ActionCodeSettings
} from "firebase/auth";
import { auth } from "./firebase";

const FALLBACK_REDIRECT_URL = "http://localhost:3000/login";

const actionCodeSettings: ActionCodeSettings = {
  url: process.env.NEXT_PUBLIC_MAGIC_LINK_REDIRECT_URL ?? FALLBACK_REDIRECT_URL,
  handleCodeInApp: true
};

export async function sendMagicLink(email: string) {
  await sendSignInLinkToEmail(auth, email, actionCodeSettings);
  if (typeof window !== "undefined") {
    window.localStorage.setItem("kindeksEmailForSignIn", email);
  }
}

export async function completeMagicLinkSignIn(): Promise<void> {
  if (typeof window === "undefined") return;

  const href = window.location.href;
  if (!isSignInWithEmailLink(auth, href)) {
    return;
  }

  let email = window.localStorage.getItem("kindeksEmailForSignIn") ?? undefined;
  if (!email) {
    email = window.prompt("Confirm your email for sign in") ?? undefined;
  }
  if (!email) return;

  await signInWithEmailLink(auth, email, href);
  window.localStorage.removeItem("kindeksEmailForSignIn");
}

