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
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;

    const updateSlides = () => {
      rafId = 0;
      const vh = window.innerHeight || 800;
      let bestIdx = 0;
      let bestDistance = Infinity;

      slideRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const centerDist = Math.abs(rect.top + Math.min(rect.height, vh) * 0.4 - vh * 0.45);
        if (rect.bottom > 80 && rect.top < vh * 0.85 && centerDist < bestDistance) {
          bestDistance = centerDist;
          bestIdx = idx;
        }

        if (prefersReduced) {
          el.style.setProperty("--slide-x", "0px");
          el.style.setProperty("--slide-y", "0px");
          el.style.setProperty("--slide-scale", "1");
          el.style.setProperty("--slide-opacity", "1");
          return;
        }

        const dir = idx % 2 === 0 ? 1 : -1;

        if (rect.top > vh * 0.14) {
          // Incoming from below: glide up, forward, and gently horizontally into place
          const enter = clamp((vh - rect.top) / (vh * 0.86), 0, 1);
          const eased = 1 - Math.pow(1 - enter, 2.2);
          const scale = 0.94 + 0.06 * eased;
          const x = dir * (1 - eased) * 28;
          const y = (1 - eased) * 24;
          const opacity = 0.55 + 0.45 * eased;

          el.style.setProperty("--slide-x", `${x.toFixed(1)}px`);
          el.style.setProperty("--slide-y", `${y.toFixed(1)}px`);
          el.style.setProperty("--slide-scale", scale.toFixed(4));
          el.style.setProperty("--slide-opacity", opacity.toFixed(3));
        } else if (rect.bottom < vh * 0.52 && idx < slideRefs.current.length - 1) {
          // Receding upward as the next layered card slides over it
          const exit = clamp((vh * 0.52 - rect.bottom) / (vh * 0.52), 0, 1);
          const scale = 1 - 0.05 * exit;
          const x = -dir * exit * 18;
          const y = exit * 28;
          const opacity = 1 - 0.34 * exit;

          el.style.setProperty("--slide-x", `${x.toFixed(1)}px`);
          el.style.setProperty("--slide-y", `${y.toFixed(1)}px`);
          el.style.setProperty("--slide-scale", scale.toFixed(4));
          el.style.setProperty("--slide-opacity", opacity.toFixed(3));
        } else {
          // Centered active card
          el.style.setProperty("--slide-x", "0px");
          el.style.setProperty("--slide-y", "0px");
          el.style.setProperty("--slide-scale", "1");
          el.style.setProperty("--slide-opacity", "1");
        }
      });

      setActiveIndex((prev) => (prev !== bestIdx ? bestIdx : prev));
    };

    const scheduleUpdate = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateSlides);
    };

    updateSlides();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [slides.length]);

  const scrollToSlide = (idx: number) => {
    const target = slideRefs.current[idx];
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <div className="aavya-carousel-deck">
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
