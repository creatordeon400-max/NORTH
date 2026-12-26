"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type SessionUser = {
  id?: string;
  name?: string | null;
  email?: string | null;
};

function extractUser(data: unknown): SessionUser | null {
  if (!data || typeof data !== "object") {
    return null;
  }
  const record = data as Record<string, unknown>;
  if (record.user && typeof record.user === "object") {
    return record.user as SessionUser;
  }
  if (record.session && typeof record.session === "object") {
    const sessionRecord = record.session as { user?: unknown };
    if (sessionRecord.user && typeof sessionRecord.user === "object") {
      return sessionRecord.user as SessionUser;
    }
  }
  return null;
}

export function SessionNav() {
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadSession() {
      try {
        const response = await fetch("/api/auth/get-session", {
          credentials: "include",
        });
        if (!response.ok) {
          if (!cancelled) {
            setUser(null);
          }
          return;
        }
        const data: unknown = await response.json();
        if (!cancelled) {
          setUser(extractUser(data));
        }
      } catch {
        // Network or parsing failure: keep the signed-out state.
      }
    }

    void loadSession();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSignOut() {
    try {
      await fetch("/api/auth/sign-out", {
        method: "POST",
        headers: { Origin: window.location.origin },
        credentials: "include",
      });
    } finally {
      window.location.reload();
    }
  }

  if (!user) {
    return (
      <Link
        href="/sign-in"
        className="inline-flex items-center rounded-full px-4 py-2 text-sm font-medium text-foreground-muted transition-colors duration-200 hover:text-foreground"
      >
        Sign in
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-1">
      <Link
        href="/account"
        className="inline-flex items-center rounded-full px-4 py-2 text-sm font-medium text-foreground-muted transition-colors duration-200 hover:text-foreground"
      >
        Account
      </Link>
      <button
        type="button"
        onClick={handleSignOut}
        className="inline-flex items-center rounded-full px-4 py-2 text-sm font-medium text-foreground-muted transition-colors duration-200 hover:text-foreground"
      >
        Sign out
      </button>
    </div>
  );
}
