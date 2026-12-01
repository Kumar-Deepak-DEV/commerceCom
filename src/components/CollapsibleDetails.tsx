"use client";

import { useState } from "react";

interface CollapsibleDetailsProps {
  title: string;
  children: React.ReactNode;
}

/**
 * Small interactive Client Component that wraps server-rendered content via children.
 */
export default function CollapsibleDetails({
  title,
  children,
}: CollapsibleDetailsProps) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <section className="rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-50 dark:text-zinc-100 dark:hover:bg-zinc-800/60"
      >
        <span>{title}</span>
        <span className="font-mono text-xs text-zinc-500">
          {isOpen ? "Hide" : "Show"}
        </span>
      </button>
      {isOpen && (
        <div className="border-t border-zinc-200 px-5 py-4 dark:border-zinc-800">
          {children}
        </div>
      )}
    </section>
  );
}
