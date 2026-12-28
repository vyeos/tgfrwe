"use client";

import { useState } from "react";
import { play } from "@/lib/sound";
import { PixelIcon } from "./PixelIcon";

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="btn btn-quiet"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(email);
        } catch {
          window.location.href = `mailto:${email}`;
          return;
        }
        play("eat");
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      }}
    >
      <PixelIcon name={copied ? "check" : "copy"} size={20} />
      <span aria-live="polite">{copied ? "Copied" : "Copy address"}</span>
    </button>
  );
}
