"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { SystemGlyph } from "@/components/diagrams/system-glyph";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/research", label: "Research" },
  { href: "/writing", label: "Writing" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

// Writing stays out of the menu until at least one article is published,
// so visitors never land on an empty archive.
export function SiteHeader({ showWriting = false }: { showWriting?: boolean }) {
  const pathname = usePathname();
  const nav = showWriting ? NAV : NAV.filter((item) => item.href !== "/writing");
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  // Escape closes the mobile menu and returns focus to the button that opened it.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="site-header">
      <div className="site-shell site-header-inner">
        <Link href="/" className="site-identity">
          <SystemGlyph />
          Mahmudun Nobi
        </Link>
        <button
          type="button"
          ref={menuButton}
          className="menu-button"
          aria-expanded={open}
          aria-controls="primary-navigation"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Close" : "Menu"}
        </button>
        <nav aria-label="Primary" className="site-nav" data-open={open ? "true" : "false"}>
          <ul
            id="primary-navigation"
            className="site-nav-list"
            onClick={() => setOpen(false)}
          >
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={pathname === item.href ? "page" : undefined}
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <a href="/resume" className="nav-resume">
                Resume
              </a>
            </li>
          </ul>
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}
