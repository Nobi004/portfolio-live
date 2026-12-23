"use client";

import { useState, useSyncExternalStore } from "react";
import { ChatPanel } from "./chat-panel";

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

export function AskWidget() {
  // Phones hide the launcher on the first screen so it never covers the hero (see globals.css).
  const atTop = useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY < 400,
    () => true,
  );
  const [open, setOpen] = useState(false);
  return (
    <div className="ask-widget" data-at-top={atTop}>
      {open ? (
        <ChatPanel onClose={() => setOpen(false)} />
      ) : (
        <button
          type="button"
          className="ask-launcher"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-label="Open the Ask About My Work assistant"
        >
          Ask<span className="ask-launcher-rest"> about my work</span>
        </button>
      )}
    </div>
  );
}
