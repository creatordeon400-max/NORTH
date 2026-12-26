import { notFound } from "next/navigation";

/**
 * Development preview gate.
 *
 * The preview is a read-only, browser-local sandbox: it creates no accounts,
 * no sessions and no database rows. In production every preview page and
 * action is unavailable (pages return 404, actions refuse to run).
 */
export function isPreviewEnabled(): boolean {
  return process.env.NODE_ENV !== "production";
}

export function assertPreviewMode(): void {
  if (!isPreviewEnabled()) {
    notFound();
  }
}

export function assertPreviewActionAllowed(): void {
  if (!isPreviewEnabled()) {
    throw new Error("The NORTH preview is not available in production.");
  }
}
