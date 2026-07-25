"use client";

import { useState, useCallback } from "react";
import { Copy, Check } from "lucide-react";

interface CopyableFieldProps {
  value: string;
  displayValue?: string;
  className?: string;
  iconSize?: number;
}

export default function CopyableField({ value, displayValue, className = "", iconSize = 13 }: CopyableFieldProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // fallback
      const ta = document.createElement("textarea");
      ta.value = value;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  }, [value]);

  return (
    <span className="inline-flex items-center gap-1.5 min-w-0 max-w-full group/copy">
      <span className={`truncate ${className}`} title={value}>
        {displayValue || value}
      </span>
      <button
        type="button"
        onClick={handleCopy}
        className="shrink-0 p-0.5 rounded opacity-0 group-hover/copy:opacity-100 focus:opacity-100 transition-opacity text-slate-400 hover:text-emerald-500"
        title={copied ? "Copied!" : "Copy to clipboard"}
        aria-label={`Copy ${value}`}
      >
        {copied ? <Check size={iconSize} className="text-emerald-500" /> : <Copy size={iconSize} />}
      </button>
    </span>
  );
}
