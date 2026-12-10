// Shared helpers for the settings template islands.
//
// The page is a demo. Requests are simulated in the browser and nothing you
// type leaves it. The "Make every save fail" switch (DemoControls) turns every
// simulated request into an error, so each form can show its error state.
// The islands hydrate separately but import this one module, so they share
// the switch state.
import { useSyncExternalStore } from 'react';

/** The fictional account shown on the page. */
export const account = {
  name: 'Maya Okafor',
  email: 'maya.okafor@paperandpine.example',
  workspace: 'paper-and-pine',
  workspaceName: 'Paper & Pine',
} as const;

/** Offset for in-page anchors, so the sticky desktop header does not cover a heading. */
export const anchorOffset = 'scroll-mt-[calc(var(--cp-header-height,4rem)+1.5rem)]';

let failSaves = false;
const listeners = new Set<() => void>();

export function setFailSaves(value: boolean): void {
  failSaves = value;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Whether simulated requests fail. Always false during server rendering. */
export function useFailSaves(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => failSaves,
    () => false,
  );
}

/** A simulated request: resolves after a short wait, or rejects when saves are set to fail. */
export function fakeRequest(ms = 700): Promise<void> {
  return new Promise((resolve, reject) => {
    window.setTimeout(() => {
      if (failSaves) {
        reject(new Error('The server did not answer within 10 seconds. Nothing was changed.'));
      } else {
        resolve();
      }
    }, ms);
  });
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** Copies text. Returns false when the browser blocks the clipboard, so the caller can say so. */
export async function copyText(text: string): Promise<boolean> {
  if (!navigator.clipboard) return false;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * Random characters from the alphabet, for demo keys and codes only.
 * The modulo step has a tiny bias, which does not matter for a demo.
 */
export function randomString(length: number, alphabet: string): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join('');
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}

export function formatTime(date: Date): string {
  return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' }).format(date);
}

/** Saves a text file through a temporary download link. */
export function downloadText(fileName: string, text: string, type = 'text/plain;charset=utf-8'): void {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
