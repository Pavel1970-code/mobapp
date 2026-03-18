import { httpsCallable } from "firebase/functions";
import { functions } from "./firebase";

export type StartReceiverSessionRequest = {
  durationMinutes: 15 | 30 | 60;
};

export type StartReceiverSessionResponse = {
  code: string;
  sessionExpiresAt: string;
  codeExpiresAt: string;
};

export type StopReceiverSessionResponse = {
  ok: boolean;
};

export type SendThanksRequest = {
  code: string;
};

export type SendThanksResponse = {
  ok: boolean;
  toUid: string;
};

const startReceiverSessionFn = httpsCallable<
  StartReceiverSessionRequest,
  StartReceiverSessionResponse
>(functions, "startReceiverSession");

const stopReceiverSessionFn = httpsCallable<unknown, StopReceiverSessionResponse>(
  functions,
  "stopReceiverSession"
);

const sendThanksFn = httpsCallable<SendThanksRequest, SendThanksResponse>(
  functions,
  "sendThanks"
);

export async function startReceiverSession(
  durationMinutes: 15 | 30 | 60
): Promise<StartReceiverSessionResponse> {
  const res = await startReceiverSessionFn({ durationMinutes });
  return res.data;
}

export async function stopReceiverSession(): Promise<StopReceiverSessionResponse> {
  const res = await stopReceiverSessionFn();
  return res.data;
}

export async function sendThanks(code: string): Promise<SendThanksResponse> {
  const res = await sendThanksFn({ code });
  return res.data;
}

