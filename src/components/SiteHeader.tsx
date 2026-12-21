"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, TrendingDown, X } from "lucide-react";
import { primaryBtn } from "@/components/styles";

const LINKS = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#features", label: "Features" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const [open, setOpen] = useState(false);

  const to = (hash: string) => (onHome ? hash : `/${hash}`);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0c0f0e]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-3" onClick={() => setOpen(false)}>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30">
            <TrendingDown className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold tracking-tight text-[#f4f7f5]">
              Meterline
            </span>
            <span className="block truncate text-[10px] font-medium tracking-[0.16em] text-[#8d9891]">
              LLM COST OPTIMIZATION
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={to(link.href)}
              className="text-sm text-[#c5cdc8] transition hover:text-white"
            >
              {link.label}
            </a>
          ))}
          <a href={to("#workload")} className={primaryBtn}>
            Analyze your costs
          </a>
        </nav>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-[#e8eeea] md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {open ? (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="border-t border-white/10 px-4 py-3 md:hidden"
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-1">
            {LINKS.map((link) => (
              <a
                key={link.href}
                href={to(link.href)}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-sm text-[#e8eeea] hover:bg-white/5"
              >
                {link.label}
              </a>
            ))}
            <a
              href={to("#workload")}
              onClick={() => setOpen(false)}
              className={`${primaryBtn} mt-2`}
            >
              Analyze your costs
            </a>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
