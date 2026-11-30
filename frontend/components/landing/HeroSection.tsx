"use client";

import React from "react";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";
import { ArrowRight, Activity, Sparkles, Dna } from "lucide-react";
import { ClayButton } from "@/components/ui/ClayButton";

interface HeadingWordToken {
  type: "word" | "space";
  text?: string;
  className?: string;
  chars?: { char: string; delay: number }[];
}

const HEADING_TOKENS: HeadingWordToken[] = (() => {
  const segments = [
    { text: "Compassionate, ", className: "" },
    { text: "hereditary-aware", className: "italic font-normal text-[var(--primary)]" },
    { text: " intelligence for women’s endocrine health.", className: "" },
  ];

  const tokens: HeadingWordToken[] = [];
  let currentDelay = 0.0;
  const step = 0.024;

  for (const seg of segments) {
    const parts = seg.text.match(/\S+|\s+/g) || [];
    for (const p of parts) {
      if (/^\s+$/.test(p)) {
        tokens.push({ type: "space", text: p });
        currentDelay += p.length * step;
      } else {
        const chars = Array.from(p).map((char) => {
          const delay = parseFloat(currentDelay.toFixed(3));
          currentDelay += step;
          return { char, delay };
        });
        tokens.push({
          type: "word",
          chars,
          className: seg.className,
        });
      }
    }
  }

  return tokens;
})();

const SUBHEADING_WORDS: { chars: { char: string; delay: number }[] }[] = (() => {
  const text =
    "AAVYA unites clinical biomarkers, Indian lifestyle contexts, and 3-generation hereditary mapping to provide calibrated PCOS risk estimation and direct connectivity to qualified reproductive specialists.";
  const words = text.split(" ");
  let currentDelay = 1.15;
  const step = 0.007;

  return words.map((word) => {
    const chars = Array.from(word).map((char) => {
      const delay = parseFloat(currentDelay.toFixed(3));
      currentDelay += step;
      return { char, delay };
    });
    currentDelay += step;
    return { chars };
  });
})();

export function HeroSection() {
  const { isSignedIn } = useUser();

  return (
    <section className="relative overflow-hidden pt-20 sm:pt-24 md:pt-28 pb-20 md:pb-28">
      {/* Ambient Floating Clay Orbs */}
      <div
        className="clay-orb absolute -top-16 -left-16 size-56 opacity-25 pointer-events-none hidden md:block blur-[1px]"
        aria-hidden="true"
      />
      <div
        className="clay-blob absolute top-1/4 -right-32 size-80 opacity-20 pointer-events-none hidden lg:block blur-[1px]"
        aria-hidden="true"
      />
      <div
        className="clay-orb absolute bottom-6 left-10 size-28 opacity-20 pointer-events-none hidden md:block blur-[1px]"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto space-y-6">
          {/* Main Title */}
          <h1
            className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[var(--foreground)] leading-[1.12]"
            aria-label="Compassionate, hereditary-aware intelligence for women’s endocrine health."
          >
            <span aria-hidden="true">
              {HEADING_TOKENS.map((token, idx) => {
                if (token.type === "space") {
                  return <span key={idx}>{token.text}</span>;
                }
                return (
                  <span
                    key={idx}
                    className={`inline-block whitespace-nowrap ${token.className || ""}`}
                  >
                    {token.chars?.map((item, charIdx) => (
                      <span
                        key={charIdx}
                        className="hero-char-reveal"
                        style={{ animationDelay: `${item.delay}s` }}
                      >
                        {item.char}
                      </span>
                    ))}
                  </span>
                );
              })}
            </span>
          </h1>

          {/* Subheading */}
          <p
            className="text-base sm:text-lg text-[var(--muted-foreground)] leading-relaxed mx-auto"
            aria-label="AAVYA unites clinical biomarkers, Indian lifestyle contexts, and 3-generation hereditary mapping to provide calibrated PCOS risk estimation and direct connectivity to qualified reproductive specialists."
          >
            <span aria-hidden="true">
              {SUBHEADING_WORDS.map((word, wordIdx) => (
                <React.Fragment key={wordIdx}>
                  <span className="inline-block whitespace-nowrap">
                    {word.chars.map((item, charIdx) => (
                      <span
                        key={charIdx}
                        className="hero-char-reveal"
                        style={{ animationDelay: `${item.delay}s` }}
                      >
                        {item.char}
                      </span>
                    ))}
                  </span>
                  {wordIdx < SUBHEADING_WORDS.length - 1 && " "}
                </React.Fragment>
              ))}
            </span>
          </p>

          {/* Dual CTAs (Auth Protected) */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2 hero-cta-reveal">
            <Link
              href={isSignedIn ? "/assessment" : "/sign-in?redirect_url=/assessment"}
              className="w-full sm:w-auto"
            >
              <ClayButton variant="primary" size="lg" className="w-full sm:w-auto gap-2.5">
                <span>Begin Confidential Assessment</span>
                <ArrowRight className="size-4" />
              </ClayButton>
            </Link>
            <Link
              href={isSignedIn ? "/doctors" : "/sign-in?redirect_url=/doctors"}
              className="w-full sm:w-auto"
            >
              <ClayButton variant="secondary" size="lg" className="w-full sm:w-auto gap-2">
                <span>Explore Specialist Network</span>
              </ClayButton>
            </Link>
          </div>
        </div>

        {/* Educational Eye-Catching Showcase: What is PCOS? (About Section) */}
        <div id="about" className="mt-14 max-w-5xl mx-auto scroll-mt-28">
          <div className="clay-card p-6 sm:p-8 text-left relative overflow-hidden">
            {/* Header */}
            <div className="pb-6 border-b border-[var(--border)]">
              <h2 className="text-2xl sm:text-3xl font-bold font-display text-[var(--foreground)] tracking-tight">
                What is Polycystic Ovary Syndrome (PCOS)?
              </h2>
              <p className="text-sm text-[var(--muted-foreground)] mt-1.5 max-w-2xl leading-relaxed">
                PCOS is a complex, whole-body endocrine and metabolic condition affecting an estimated{" "}
                <span className="font-semibold text-[var(--foreground)]">1 in 5 Indian women</span>. Far beyond just ovaries, it influences insulin regulation, hormone synthesis, cycles, and hereditary risk.
              </p>
            </div>

            {/* 3 Pillar Cards for PCOS Core Manifestations */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Pillar 1: Ovulatory & Menstrual Patterns */}
              <div className="clay-card-inset p-4.5 transition-transform hover:-translate-y-1">
                <div className="clay-icon-tile size-11 mb-3 text-[var(--leaf)]">
                  <Activity className="size-5" />
                </div>
                <h3 className="font-display font-bold text-sm text-[var(--foreground)]">
                  1. Ovulatory Dysfunction
                </h3>
                <p className="text-xs text-[var(--muted-foreground)] mt-1.5 leading-relaxed">
                  Infrequent, irregular, or missed menstrual cycles (&gt;35 days or &lt;8 periods/year). Chronic anovulation impacts natural progesterone balance and reproductive health.
                </p>
                <span className="inline-block mt-3 text-[11px] font-semibold text-[var(--leaf)]">
                  Marker: Oligo- / Amenorrhea
                </span>
              </div>

              {/* Pillar 2: Androgen Excess */}
              <div className="clay-card-inset p-4.5 transition-transform hover:-translate-y-1">
                <div className="clay-icon-tile size-11 mb-3 text-[var(--deep-rose)]">
                  <Sparkles className="size-5" />
                </div>
                <h3 className="font-display font-bold text-sm text-[var(--foreground)]">
                  2. Hyperandrogenism
                </h3>
                <p className="text-xs text-[var(--muted-foreground)] mt-1.5 leading-relaxed">
                  Elevated androgen (testosterone/DHEA-S) levels manifesting physically as hirsutism (excess facial and body hair), persistent cystic acne, and androgenic alopecia.
                </p>
                <span className="inline-block mt-3 text-[11px] font-semibold text-[var(--deep-rose)]">
                  Marker: Clinical or Biochemical
                </span>
              </div>

              {/* Pillar 3: Polycystic Ovarian Morphology & Metabolism */}
              <div className="clay-card-inset p-4.5 transition-transform hover:-translate-y-1 sm:col-span-2 lg:col-span-1">
                <div className="clay-icon-tile size-11 mb-3 text-[var(--dark-text)]">
                  <Dna className="size-5" />
                </div>
                <h3 className="font-display font-bold text-sm text-[var(--foreground)]">
                  3. Ovarian & Metabolic Triad
                </h3>
                <p className="text-xs text-[var(--muted-foreground)] mt-1.5 leading-relaxed">
                  Ultrasound appearance of multiple immature follicles (&quot;string-of-pearls&quot;) paired with insulin resistance in over 70% of cases, driving fatigue and weight shifts.
                </p>
                <span className="inline-block mt-3 text-[11px] font-semibold text-[var(--dark-text)]">
                  Marker: PCOM & Insulin Resistance
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
