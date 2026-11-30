"use client";

import { useEffect, useRef } from "react";

import { getScrollEngine } from "@/lib/scroll-engine";

// Peak opacity applied at the very top of the page, layered on top of the
// built-in vertical gradient. Kept strong enough to read as "pitch black at
// the top", while text and opaque cards (which live in the z-10 content
// layer above this overlay) stay legible as the page lightens going down.
//
// The ceiling comes from the --dusk-max-opacity custom property, which drops
// once containment is broken (see .unbound-mode in globals.css), so unlocking
// visibly lifts the mood of the whole page.
const FALLBACK_MAX_OPACITY = 0.72;

/**
 * A fixed full-viewport dusk tint that starts pitch black at the top of the
 * page and progressively lightens as you scroll down, so the lower sections
 * read as brighter against the dark mode background. It combines a vertical
 * gradient (black at the top of the viewport, transparent at the bottom)
 * with a scroll-linked opacity ramp that is strongest at the top of the page
 * and fades toward the bottom. It sits at z-0 behind the page content
 * (wrapped in a relative z-10 layer in the layout), so it darkens the top
 * sections without dimming text or opaque cards lower down. Driven by the
 * shared scroll engine; pointer-events-none and aria-hidden.
 */
export function ScrollDusk() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // The engine calls back immediately and owns the single rAF loop plus the
    // reduced-motion guard (it passes 0 when motion is reduced).
    return getScrollEngine().subscribe((global) => {
      const ceiling = Number.parseFloat(
        getComputedStyle(el).getPropertyValue("--dusk-max-opacity"),
      );
      const max = Number.isFinite(ceiling)
        ? ceiling
        : FALLBACK_MAX_OPACITY;
      // Invert: opacity is strongest at the top of the page (global=0) and
      // fades toward the bottom (global=1), so the page lightens as you
      // scroll down.
      el.style.opacity = ((1 - global) * max).toFixed(3);
    });
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      style={{ opacity: 0 }}
      className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-t from-black via-black/60 to-transparent"
    />
  );
}
