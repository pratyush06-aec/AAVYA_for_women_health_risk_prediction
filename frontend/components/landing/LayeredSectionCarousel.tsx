"use client";

import React, { useEffect, useRef, useState } from "react";
import "./LayeredSectionCarousel.css";

interface SectionSlideConfig {
  id: string;
  label: string;
  children: React.ReactNode;
}

interface LayeredSectionCarouselProps {
  slides: SectionSlideConfig[];
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function LayeredSectionCarousel({ slides }: LayeredSectionCarouselProps) {
  const deckRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;

    const updateStickyOffsets = () => {
      const vh = window.innerHeight || 800;
      slideRefs.current.forEach((el, idx) => {
        if (!el) return;
        // Short cards pin below the navbar; tall cards scroll completely before pinning at their bottom edge
        const idealTop = idx === 0 ? 0 : 84;
        const maxStickyTop = vh - el.offsetHeight - 14;
        const stickyTop = el.offsetHeight >= vh - 96 ? maxStickyTop : idealTop;
        el.style.setProperty("--sticky-top", `${Math.round(stickyTop)}px`);
      });
    };

    const updateSlides = () => {
      rafId = 0;
      const vh = window.innerHeight || 800;
      const vw = window.innerWidth || 1280;
      const enterSweepX = vw < 640 ? 28 : 72;
      const exitDriftX = vw < 640 ? 12 : 26;
      const rects = slideRefs.current.map((el) => el?.getBoundingClientRect() ?? null);
      let bestIdx = 0;
      let bestScore = -1;

      slideRefs.current.forEach((el, idx) => {
        const rect = rects[idx];
        if (!el || !rect) return;

        // Track which card occupies most of the active central band
        const visibleTop = Math.max(rect.top, 80);
        const visibleBottom = Math.min(rect.bottom, vh);
        const visibleHeight = Math.max(0, visibleBottom - visibleTop);
        if (visibleHeight > bestScore) {
          bestScore = visibleHeight;
          bestIdx = idx;
        }

        if (prefersReduced) {
          el.style.setProperty("--slide-x", "0px");
          el.style.setProperty("--slide-y", "0px");
          el.style.setProperty("--slide-scale", "1");
          el.style.setProperty("--slide-rx", "0deg");
          el.style.setProperty("--slide-rz", "0deg");
          el.style.setProperty("--slide-opacity", "1");
          return;
        }

        const dir = idx % 2 === 0 ? 1 : -1;
        const nextRect = idx < rects.length - 1 ? rects[idx + 1] : null;

        // 1. Incoming draw motion: card glides out & up from the deck stack
        if (idx > 0 && rect.top > vh * 0.16) {
          const enter = clamp((vh - rect.top) / (vh * 0.84), 0, 1);
          const eased = 1 - Math.pow(1 - enter, 2.3);
          const scale = 0.90 + 0.10 * eased;
          const x = dir * (1 - eased) * enterSweepX;
          const y = (1 - eased) * 44;
          const rz = dir * (1 - eased) * 2.0;
          const opacity = 0.45 + 0.55 * eased;

          el.style.setProperty("--slide-x", `${x.toFixed(1)}px`);
          el.style.setProperty("--slide-y", `${y.toFixed(1)}px`);
          el.style.setProperty("--slide-scale", scale.toFixed(4));
          el.style.setProperty("--slide-rx", "0deg");
          el.style.setProperty("--slide-rz", `${rz.toFixed(2)}deg`);
          el.style.setProperty("--slide-opacity", opacity.toFixed(3));
          return;
        }

        // 2. Covered / receding motion: as next card overlaps this pinned card, sink back into deck
        if (nextRect && nextRect.top < vh * 0.75) {
          const cover = clamp((vh * 0.75 - nextRect.top) / (vh * 0.65), 0, 1);
          const easedCover = cover * cover * (3 - 2 * cover);
          const scale = 1 - 0.10 * easedCover;
          const x = -dir * easedCover * exitDriftX;
          const y = -easedCover * 20;
          const rx = -easedCover * 4.5;
          const opacity = 1 - 0.54 * easedCover;

          el.style.setProperty("--slide-x", `${x.toFixed(1)}px`);
          el.style.setProperty("--slide-y", `${y.toFixed(1)}px`);
          el.style.setProperty("--slide-scale", scale.toFixed(4));
          el.style.setProperty("--slide-rx", `${rx.toFixed(2)}deg`);
          el.style.setProperty("--slide-rz", "0deg");
          el.style.setProperty("--slide-opacity", opacity.toFixed(3));
          return;
        }

        // 3. Focused active card at top of deck
        el.style.setProperty("--slide-x", "0px");
        el.style.setProperty("--slide-y", "0px");
        el.style.setProperty("--slide-scale", "1");
        el.style.setProperty("--slide-rx", "0deg");
        el.style.setProperty("--slide-rz", "0deg");
        el.style.setProperty("--slide-opacity", "1");
      });

      setActiveIndex((prev) => (prev !== bestIdx ? bestIdx : prev));
    };

    const scheduleUpdate = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateSlides);
    };

    const handleResize = () => {
      updateStickyOffsets();
      scheduleUpdate();
    };

    const resizeObserver = new ResizeObserver(() => {
      updateStickyOffsets();
      scheduleUpdate();
    });
    slideRefs.current.forEach((el) => {
      if (el) resizeObserver.observe(el);
    });

    updateStickyOffsets();
    updateSlides();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", handleResize);
    };
  }, [slides.length]);

  const scrollToSlide = (idx: number) => {
    const deck = deckRef.current;
    if (!deck) return;
    if (idx === 0) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    // Sum natural un-pinned heights so sticky positioning never offsets scroll target
    const deckTop = deck.getBoundingClientRect().top + window.scrollY;
    let offset = 0;
    for (let k = 0; k < idx; k++) {
      const node = slideRefs.current[k];
      if (!node) continue;
      const styles = window.getComputedStyle(node);
      const marginTop = parseFloat(styles.marginTop) || 0;
      const marginBottom = parseFloat(styles.marginBottom) || 0;
      offset += node.offsetHeight + marginTop + marginBottom;
    }

    window.scrollTo({ top: Math.max(0, deckTop + offset - 88), behavior: "smooth" });
  };

  return (
    <>
      <div ref={deckRef} className="aavya-carousel-deck">
        {slides.map((slide, idx) => {
          const isLayered = idx > 0;
          const isAlt = idx % 2 === 0;
          const isFooter = idx === slides.length - 1;
          return (
            <div
              key={slide.id}
              ref={(el) => {
                slideRefs.current[idx] = el;
              }}
              style={{ zIndex: idx + 1 }}
              className={`aavya-carousel-slide ${
                isLayered
                  ? `aavya-carousel-slide--layered ${isAlt ? "aavya-carousel-slide--layered-alt" : ""} ${
                      isFooter ? "aavya-carousel-slide--footer" : ""
                    }`
                  : ""
              }`}
            >
              {isLayered && <div className="aavya-deck-handle" aria-hidden="true" />}
              {slide.children}
            </div>
          );
        })}
      </div>

      {/* Minimal Carousel Slide Indicator (Desktop XL) */}
      <nav
        aria-label="Page sections"
        className="hidden xl:flex fixed right-4 top-1/2 -translate-y-1/2 z-40 flex-col items-center gap-2 px-1.5 py-2.5 rounded-full bg-[var(--surface-primary)]/45 backdrop-blur-md border border-[var(--border)] shadow-sm"
      >
        {slides.map((slide, idx) => {
          const isActive = activeIndex === idx;
          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => scrollToSlide(idx)}
              aria-label={`Jump to ${slide.label}`}
              title={slide.label}
              className={`rounded-full transition-all duration-200 cursor-pointer ${
                isActive
                  ? "w-2 h-5 bg-[var(--primary)]"
                  : "size-2 bg-[var(--muted-foreground)]/40 hover:bg-[var(--primary)]/70"
              }`}
            />
          );
        })}
      </nav>
    </>
  );
}
