import React from "react";
import { ClayCard } from "@/components/ui/ClayCard";

export function HowItWorksSection() {
  const steps = [
    {
      number: "01",
      title: "Guided Multi-Dimensional Assessment",
      description:
        "Answer structured questions spanning menstrual regularity, phenotypic signs (acne, hirsutism, alopecia), metabolic indicators, and maternal/sibling family history. You can also describe symptoms in your own natural words.",
    },
    {
      number: "02",
      title: "Calibrated ML Risk Inference",
      description:
        "Our serialized machine learning model computes a probabilistic risk estimate (0%–100%) and stratifies risk into Low, Moderate, or Elevated tiers, highlighting the top factors driving your personalized score.",
    },
    {
      number: "03",
      title: "Physician-Ready Summary & Connectivity",
      description:
        "Receive a structured summary designed specifically for clinical consultations. Match with verified reproductive endocrinologists and gynecologists in your area for timely, definitive diagnosis.",
    },
  ];

  return (
    <section id="how-it-works" className="py-10 lg:py-12 border-t border-[var(--border)] bg-[var(--surface-secondary)]/25">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8 lg:mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold font-display text-[var(--foreground)]">
            How AAVYA Empowers Your Healthcare Journey
          </h2>
          <p className="text-xs sm:text-sm text-[var(--muted-foreground)] mt-2">
            Transforming uncertainty into objective clinical data you and your healthcare provider can trust.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl mx-auto">
          {steps.map((step) => (
            <ClayCard key={step.number} interactive className="relative flex flex-col justify-between p-5 sm:p-6">
              <div>
                <div className="mb-3">
                  <span className="text-2xl font-display font-bold text-[var(--text-muted)] opacity-60">
                    {step.number}
                  </span>
                </div>

                <h3 className="text-base font-bold font-display text-[var(--foreground)] mb-2">
                  {step.title}
                </h3>
                <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
                  {step.description}
                </p>
              </div>
            </ClayCard>
          ))}
        </div>
      </div>
    </section>
  );
}
