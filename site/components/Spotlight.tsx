"use client";

import type { PointerEvent, ReactNode } from "react";

// Adapted from React Bits SpotlightCard; see public/react-bits-license.txt.
export default function Spotlight({ children, className }: { children: ReactNode; className: string }) {
  function follow(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    card.style.setProperty("--light-x", `${x * 100}%`);
    card.style.setProperty("--light-y", `${y * 100}%`);
    card.style.setProperty("--tilt-x", `${(0.5 - y) * 6}deg`);
    card.style.setProperty("--tilt-y", `${(x - 0.5) * 6}deg`);
  }
  return <div className={`spotlight ${className}`} onPointerMove={follow}>{children}</div>;
}
