import React from "react";
import { Navbar } from "@/components/landing/Navbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { BiomarkerQuadrantSection } from "@/components/landing/BiomarkerQuadrantSection";
import { AssessmentPreviewSection } from "@/components/landing/AssessmentPreviewSection";
import { DoctorNetworkSection } from "@/components/landing/DoctorNetworkSection";
import { PrivacySecuritySection } from "@/components/landing/PrivacySecuritySection";
import { FaqSection } from "@/components/landing/FaqSection";
import { AavyaFooter } from "@/components/landing/AavyaFooter";
import { LayeredSectionCarousel } from "@/components/landing/LayeredSectionCarousel";

export default function HomePage() {
  return (
    <main className="min-h-dvh flex flex-col bg-transparent text-[var(--foreground)] selection:bg-[#E99196] selection:text-[#352326]">
      {/* 1. Sticky Glassmorphic Navbar */}
      <Navbar />

      {/* Layered Scroll Carousel Deck */}
      <LayeredSectionCarousel
        slides={[
          { id: "hero", label: "Overview", children: <HeroSection /> },
          { id: "quadrants", label: "4-Quadrant Model", children: <BiomarkerQuadrantSection /> },
          { id: "how-it-works", label: "How AAVYA Works", children: <HowItWorksSection /> },
          { id: "assessment-preview", label: "Inference Engine", children: <AssessmentPreviewSection /> },
          { id: "physicians", label: "Specialists", children: <DoctorNetworkSection /> },
          { id: "privacy", label: "Privacy & Security", children: <PrivacySecuritySection /> },
        ]}
      />

      {/* Unified Closing Band: FAQ & Footer attached cleanly as one unlayered section */}
      <div className="relative z-10 bg-[var(--blush-canvas)] border-t border-[var(--border)] shadow-[0_-18px_40px_rgba(130,72,80,0.08)]">
        <FaqSection />
        <AavyaFooter />
      </div>
    </main>
  );
}
