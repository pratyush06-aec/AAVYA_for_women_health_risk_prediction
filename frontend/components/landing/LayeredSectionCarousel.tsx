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
        // Short cards pin cleanly below the navbar; tall cards scroll completely before pinning
        const idealTop = idx === 0 ? 0 : 88;
        const maxStickyTop = vh - el.offsetHeight - 12;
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
          el.style.pointerEvents = "";
          return;
        }

        const dir = idx % 2 === 0 ? 1 : -1;
        const nextRect = idx < rects.length - 1 ? rects[idx + 1] : null;
        const settleTop = Math.max(96, vh * 0.16);

        // 1. Incoming draw motion: card fades in & glides up from the deck stack
        if (idx > 0 && rect.top > settleTop) {
          const enter = clamp((vh - rect.top) / Math.max(1, vh - settleTop), 0, 1);
          const eased = 1 - Math.pow(1 - enter, 2.3);
          const fadeInProgress = clamp((vh * 0.96 - rect.top) / Math.max(1, vh * 0.66), 0, 1);
          const opacity = 1 - Math.pow(1 - fadeInProgress, 2.2);
          const scale = 0.90 + 0.10 * eased;
          const x = dir * (1 - eased) * enterSweepX;
          const y = (1 - eased) * 44;
          const rz = dir * (1 - eased) * 2.0;

          el.style.setProperty("--slide-x", `${x.toFixed(1)}px`);
          el.style.setProperty("--slide-y", `${y.toFixed(1)}px`);
          el.style.setProperty("--slide-scale", scale.toFixed(4));
          el.style.setProperty("--slide-rx", "0deg");
          el.style.setProperty("--slide-rz", `${rz.toFixed(2)}deg`);
          el.style.setProperty("--slide-opacity", opacity.toFixed(3));
          el.style.pointerEvents = opacity < 0.08 ? "none" : "";
          return;
        }

        // 2. Covered / receding motion: as next card overlaps this pinned card, smoothly fade out into deck
        if (nextRect && nextRect.top < vh * 0.86) {
          const cover = clamp((vh * 0.86 - nextRect.top) / (vh * 0.68), 0, 1);
          const easedCover = cover * cover * (3 - 2 * cover);
          const scale = 1 - 0.10 * easedCover;
          const x = -dir * easedCover * exitDriftX;
          const y = -easedCover * 24;
          const rx = -easedCover * 4.5;
          const opacity = 1 - easedCover;

          el.style.setProperty("--slide-x", `${x.toFixed(1)}px`);
          el.style.setProperty("--slide-y", `${y.toFixed(1)}px`);
          el.style.setProperty("--slide-scale", scale.toFixed(4));
          el.style.setProperty("--slide-rx", `${rx.toFixed(2)}deg`);
          el.style.setProperty("--slide-rz", "0deg");
          el.style.setProperty("--slide-opacity", opacity.toFixed(3));
          el.style.pointerEvents = opacity < 0.08 ? "none" : "";
          return;
        }

        // 3. Focused active card at top of deck
        el.style.setProperty("--slide-x", "0px");
        el.style.setProperty("--slide-y", "0px");
        el.style.setProperty("--slide-scale", "1");
        el.style.setProperty("--slide-rx", "0deg");
        el.style.setProperty("--slide-rz", "0deg");
        el.style.setProperty("--slide-opacity", "1");
        el.style.pointerEvents = "";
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
          return (
            <div
              key={slide.id}
              ref={(el) => {
                slideRefs.current[idx] = el;
              }}
              style={{ zIndex: idx + 1 }}
              className={`aavya-carousel-slide ${
                isLayered
                  ? `aavya-carousel-slide--layered ${isAlt ? "aavya-carousel-slide--layered-alt" : ""}`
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
        className="hidden xl:flex fixed right-4 top-1/2 -translate-y-1/2 z-40 flex-col items-center gap-2 px-2 py-2.5 rounded-full clay-navbar"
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
