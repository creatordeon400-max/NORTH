"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";

type InstallState = "idle" | "installing" | "installed";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

function subscribe() {
  return () => {};
}

function useMounted() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}

function getStandalone() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function InstallNorthPanel() {
  const mounted = useMounted();
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [state, setState] = useState<InstallState>("idle");
  const [installed, setInstalled] = useState(false);

  const standalone = mounted && (getStandalone() || installed);
  const ios = mounted && /iphone|ipad|ipod/i.test(window.navigator.userAgent);

  useEffect(() => {
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferred(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferred(null);
      setState("installed");
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function handleInstall() {
    if (!deferred) return;
    setState("installing");
    await deferred.prompt();
    const choice = await deferred.userChoice;
    if (choice.outcome === "accepted") {
      setState("installed");
      setInstalled(true);
      setDeferred(null);
    } else {
      setState("idle");
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="rounded-[24px] border border-[#e6e6e8] bg-[#fafafc] p-6 sm:p-7">
        <p className="text-[12px] font-semibold tracking-[0.08em] text-[#c81e2a] uppercase">
          Install status
        </p>
        {standalone || state === "installed" ? (
          <>
            <h3 className="mt-3 text-[24px] font-semibold tracking-[-0.02em] text-[#1d1d1f]">
              NORTH is installed.
            </h3>
            <p className="mt-2 text-[15px] leading-[1.47] text-[#707070]">
              Open NORTH from your home screen or desktop launcher for the full app-shell
              experience with the Nova icon.
            </p>
            <Link href="/preview" className="np-btn np-btn-primary mt-6">
              Open JAMB Preview
            </Link>
          </>
        ) : deferred ? (
          <>
            <h3 className="mt-3 text-[24px] font-semibold tracking-[-0.02em] text-[#1d1d1f]">
              Ready to install on this device.
            </h3>
            <p className="mt-2 text-[15px] leading-[1.47] text-[#707070]">
              Your browser supports direct install. NORTH will be added with the Nova app icon.
            </p>
            <button
              type="button"
              onClick={handleInstall}
              disabled={state === "installing"}
              className="np-btn np-btn-primary mt-6"
            >
              {state === "installing" ? "Opening install prompt..." : "Install NORTH"}
            </button>
          </>
        ) : (
          <>
            <h3 className="mt-3 text-[24px] font-semibold tracking-[-0.02em] text-[#1d1d1f]">
              Install NORTH from your browser.
            </h3>
            <p className="mt-2 text-[15px] leading-[1.47] text-[#707070]">
              {ios
                ? "On iPhone or iPad, use Safari’s Share menu, then choose “Add to Home Screen”."
                : "Use your browser menu to install this app. On Chrome or Edge, look for “Install app” or “Add to Home screen” in the address bar or menu."}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/preview" className="np-btn np-btn-outline">
                Use NORTH in browser
              </Link>
            </div>
          </>
        )}
      </div>

      <div className="rounded-[24px] bg-white p-6 sm:p-7">
        <p className="text-[12px] font-semibold tracking-[0.08em] text-[#707070] uppercase">
          Quick steps
        </p>
        <ol className="mt-4 space-y-4">
          {[
            {
              n: "1",
              title: "Open the install option",
              text: ios
                ? "Tap Share in Safari, then scroll to Add to Home Screen."
                : "Click the install icon in the address bar, or open the browser menu.",
            },
            {
              n: "2",
              title: "Confirm NORTH",
              text: "Check the Nova icon and the NORTH name, then confirm Install/Add.",
            },
            {
              n: "3",
              title: "Launch from your device",
              text: "Open NORTH from your home screen or desktop for a focused app window.",
            },
          ].map((step) => (
            <li key={step.n} className="flex gap-3.5">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#fdecee] text-[12px] font-semibold text-[#c81e2a]">
                {step.n}
              </span>
              <div>
                <p className="text-[14px] font-semibold text-[#1d1d1f]">{step.title}</p>
                <p className="mt-0.5 text-[13px] leading-[1.45] text-[#707070]">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
