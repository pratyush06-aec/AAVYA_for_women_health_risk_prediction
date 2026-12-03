"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { Activity, RefreshCw, Info, Lock, ArrowRight } from "lucide-react";
import { ClayButton } from "@/components/ui/ClayButton";
import { Badge } from "@/components/ui/Badge";
import { predictPCOSRisk, AssessmentPredictionResponse } from "@/lib/api";

export function AssessmentPreviewSection() {
  const { isSignedIn } = useUser();
  const router = useRouter();

  const [formData, setFormData] = useState<Record<string, string>>({
    age: "24",
    weight_kg: "68",
    height_cm: "162",
    cycle_regularity: "Irregular",
    cycle_length_days: "42",
    weight_gain_flag: "Yes",
    hirsutism_flag: "Yes",
    skin_darkening_flag: "Yes",
    hair_loss_flag: "Yes",
    acne_flag: "Yes",
    fast_food_flag: "Yes",
    regular_exercise_flag: "No",
    family_history_pcos: "Yes",
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AssessmentPredictionResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleRunAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) {
      router.push("/sign-in?redirect_url=/assessment");
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const payload: Record<string, string | number | boolean> = {
        age: parseFloat(formData.age) || 24,
        weight_kg: parseFloat(formData.weight_kg) || 60,
        height_cm: parseFloat(formData.height_cm) || 160,
        cycle_regularity: formData.cycle_regularity,
        cycle_length_days: parseFloat(formData.cycle_length_days) || 30,
        weight_gain_flag: formData.weight_gain_flag,
        hirsutism_flag: formData.hirsutism_flag,
        skin_darkening_flag: formData.skin_darkening_flag,
        hair_loss_flag: formData.hair_loss_flag,
        acne_flag: formData.acne_flag,
        fast_food_flag: formData.fast_food_flag,
        regular_exercise_flag: formData.regular_exercise_flag,
        family_history_pcos: formData.family_history_pcos,
      };

      const weight = typeof payload.weight_kg === "number" ? payload.weight_kg : 60;
      const height = typeof payload.height_cm === "number" ? payload.height_cm : 160;
      if (weight && height) {
        const heightM = height / 100;
        payload.bmi = Number((weight / (heightM * heightM)).toFixed(2));
      }

      const res = await predictPCOSRisk(payload);
      setResult(res);
      setError(null);
    } catch (err: unknown) {
      console.warn("Assessment calculation notice:", err);
      const msg = err instanceof Error ? err.message : "Failed to calculate assessment indicators.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="assessment-preview"
      className="relative isolate overflow-hidden py-20 lg:py-24 border-t border-white/10 bg-[#080d17] text-white"
      style={{ "--text-primary": "#ffffff" } as React.CSSProperties}
    >
      {/* Cinematic Blue Ambient Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse at 26% 52%, rgba(56, 111, 164, 0.24), transparent 50%), radial-gradient(ellipse at 82% 28%, rgba(36, 65, 99, 0.18), transparent 52%)",
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center mb-12 lg:mb-14">
          <span className="inline-block text-[11px] font-semibold uppercase tracking-[3px] text-[#91b5d3] mb-3">
            AAVYA · HEREDITYAI
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold font-display text-white text-balance">
            Experience the Inference Engine
          </h2>
          <p className="text-sm sm:text-base text-[#a8b6c7] mt-2.5 text-pretty max-w-2xl mx-auto">
            Test our serialized model bundle with sample clinical and lifestyle indicators. See how the engine imputes, scales, and computes probability in real time.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
          {/* Left/Backdrop: Preserved 3D Laptop & Floating Translucent Screens Visual */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-[500px] lg:max-w-[736px]">
              <Image
                src="/images/aavya-hero-reference.jpg"
                alt="Metallic laptop with layered floating translucent website interfaces in a cinematic blue environment"
                width={736}
                height={736}
                priority
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="block w-full h-auto object-contain"
                style={{
                  filter: "none",
                  transform: "none",
                  border: "none",
                  borderRadius: 0,
                  boxShadow: "none",
                }}
              />
            </div>
          </div>

          {/* Right: Elevated 3D Glassmorphic Front Screen Representing Interactive Engine */}
          <div className="lg:col-span-7 relative pt-3 md:pt-6 md:pl-6">
            {/* Layered Back Translucent Glass Screen Planes */}
            <div
              aria-hidden="true"
              className="hidden md:block pointer-events-none absolute top-0 left-0 right-8 bottom-8 rounded-2xl border border-[#b2d5ef]/15 bg-[#92b8d8]/[0.04] backdrop-blur-xs"
            />
            <div
              aria-hidden="true"
              className="hidden md:block pointer-events-none absolute top-3 left-3 right-4 bottom-4 rounded-2xl border border-[#b2d5ef]/20 bg-[#5d91be]/[0.07] backdrop-blur-sm"
            />

            {/* Crisp Front Elevated Glassmorphic Screen Window */}
            <div className="relative z-10 rounded-2xl border border-[#b2d5ef]/30 bg-[#0d1422]/85 backdrop-blur-xl shadow-[0_28px_70px_rgba(2,6,14,0.8)] overflow-hidden">
              {/* Minimal Glass Browser Window Chrome */}
              <div className="px-4 py-2.5 border-b border-[#b2d5ef]/15 bg-white/[0.03] flex items-center justify-between">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="size-2.5 rounded-full bg-white/25" />
                  <span className="size-2.5 rounded-full bg-white/15" />
                  <span className="size-2.5 rounded-full bg-white/15" />
                </div>
                <span className="text-[11px] font-medium tracking-wide text-[#91b5d3]">
                  aavya.health/inference-engine
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#92b8d8]/80">
                  Live
                </span>
              </div>

              {/* Complete Interactive Inference Engine Inside Elevated Front Screen */}
              <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
                {/* Interactive Form Panel */}
                <div className="md:col-span-7 rounded-xl border border-white/12 bg-[#161b2a]/85 p-4 sm:p-5 shadow-inner">
                  <div className="pb-3 mb-4 border-b border-white/10">
                    <h3 className="text-base font-bold font-display text-white">
                      Preliminary Parameter Input
                    </h3>
                    <p className="text-xs text-[#a8b6c7] mt-0.5">
                      Select sample clinical and lifestyle attributes
                    </p>
                  </div>

                  <form onSubmit={handleRunAssessment} className="space-y-3.5">
                    <div className="grid grid-cols-3 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#e2eaf4] mb-1">
                          Age (yrs)
                        </label>
                        <input
                          type="number"
                          value={formData.age}
                          onChange={(e) => handleInputChange("age", e.target.value)}
                          className="w-full text-xs px-2.5 py-2 rounded-lg bg-[#0d1320] border border-white/15 text-white tabular-nums focus:outline-none focus:ring-1 focus:ring-[#92b8d8]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#e2eaf4] mb-1">
                          Weight (kg)
                        </label>
                        <input
                          type="number"
                          value={formData.weight_kg}
                          onChange={(e) => handleInputChange("weight_kg", e.target.value)}
                          className="w-full text-xs px-2.5 py-2 rounded-lg bg-[#0d1320] border border-white/15 text-white tabular-nums focus:outline-none focus:ring-1 focus:ring-[#92b8d8]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#e2eaf4] mb-1">
                          Height (cm)
                        </label>
                        <input
                          type="number"
                          value={formData.height_cm}
                          onChange={(e) => handleInputChange("height_cm", e.target.value)}
                          className="w-full text-xs px-2.5 py-2 rounded-lg bg-[#0d1320] border border-white/15 text-white tabular-nums focus:outline-none focus:ring-1 focus:ring-[#92b8d8]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#e2eaf4] mb-1">
                          Menstrual Cycle
                        </label>
                        <select
                          value={formData.cycle_regularity}
                          onChange={(e) => handleInputChange("cycle_regularity", e.target.value)}
                          className="w-full text-xs px-2.5 py-2 rounded-lg bg-[#0d1320] border border-white/15 text-white focus:outline-none focus:ring-1 focus:ring-[#92b8d8]"
                        >
                          <option value="Regular" className="bg-[#0d1320] text-white">
                            Regular
                          </option>
                          <option value="Irregular" className="bg-[#0d1320] text-white">
                            Irregular
                          </option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#e2eaf4] mb-1">
                          Avg. Cycle Days
                        </label>
                        <input
                          type="number"
                          value={formData.cycle_length_days}
                          onChange={(e) => handleInputChange("cycle_length_days", e.target.value)}
                          className="w-full text-xs px-2.5 py-2 rounded-lg bg-[#0d1320] border border-white/15 text-white tabular-nums focus:outline-none focus:ring-1 focus:ring-[#92b8d8]"
                        />
                      </div>
                    </div>

                    {/* Binary Symptom Checkboxes */}
                    <div className="pt-1">
                      <span className="block text-[11px] font-semibold text-[#e2eaf4] mb-2">
                        Observed Physical & Hereditary Factors
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
                        {[
                          { key: "weight_gain_flag", label: "Unexplained Weight Gain" },
                          { key: "hirsutism_flag", label: "Excess Facial/Body Hair" },
                          { key: "skin_darkening_flag", label: "Skin Darkening (Neck/Creases)" },
                          { key: "hair_loss_flag", label: "Scalp Hair Thinning" },
                          { key: "acne_flag", label: "Severe / Adult Acne" },
                          { key: "family_history_pcos", label: "Family History of PCOS" },
                          { key: "fast_food_flag", label: "Frequent Fast Food Intake" },
                          { key: "regular_exercise_flag", label: "Regular Weekly Exercise" },
                        ].map((item) => {
                          const isYes = formData[item.key] === "Yes";
                          return (
                            <button
                              type="button"
                              key={item.key}
                              onClick={() => handleInputChange(item.key, isYes ? "No" : "Yes")}
                              className={`text-left px-2.5 py-1.5 rounded-lg border text-[11px] transition-colors duration-150 flex items-center justify-between gap-2 active:scale-[0.97] ${
                                isYes
                                  ? "bg-[#3b293d]/80 border-[#d58da4]/75 text-white font-semibold shadow-xs"
                                  : "bg-white/[0.04] border-white/12 text-[#a8b6c7] hover:border-[#92b8d8]/45"
                              }`}
                            >
                              <span className="truncate">{item.label}</span>
                              <span
                                className={`size-2 rounded-full shrink-0 ${
                                  isYes ? "bg-[#e99196]" : "bg-white/30"
                                }`}
                              />
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-2">
                      {!isSignedIn ? (
                        <Link
                          href="/sign-in?redirect_url=/assessment"
                          className="w-full clay-button-primary py-2.5 text-xs font-semibold flex items-center justify-center gap-2 active:scale-[0.97]"
                        >
                          <Lock className="size-3.5 shrink-0" />
                          <span>Sign In to Run Predictive Engine →</span>
                        </Link>
                      ) : (
                        <ClayButton
                          type="submit"
                          variant="primary"
                          size="md"
                          className="w-full gap-2"
                          disabled={loading}
                        >
                          {loading ? (
                            <>
                              <RefreshCw className="size-4 shrink-0 animate-spin" />
                              <span>Running Calibrated Model...</span>
                            </>
                          ) : (
                            <>
                              <Activity className="size-4 shrink-0" />
                              <span>Compute Statistical Risk</span>
                            </>
                          )}
                        </ClayButton>
                      )}
                    </div>
                  </form>
                </div>

                {/* Real-Time Prediction Result Panel */}
                <div className="md:col-span-5 rounded-xl border border-white/12 bg-[#131928]/85 p-4 sm:p-5 flex flex-col justify-between min-h-[340px]">
                  {result ? (
                    <div className="space-y-4 animate-in fade-in duration-300">
                      <div className="flex items-center justify-between pb-2.5 border-b border-white/10">
                        <span className="text-xs font-semibold text-[#a8b6c7]">
                          Risk Stratification
                        </span>
                        <Badge
                          variant={
                            result.risk_category === "Elevated Risk"
                              ? "coral"
                              : result.risk_category === "Moderate Risk"
                              ? "gold"
                              : "sage"
                          }
                        >
                          {result.risk_category}
                        </Badge>
                      </div>

                      <div className="text-center py-1">
                        <div className="text-4xl sm:text-5xl font-extrabold font-display tabular-nums text-white">
                          {result.risk_percentage}%
                        </div>
                        <div className="text-xs text-[#a8b6c7] mt-1 font-medium">
                          Calibrated Model Probability
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-[#dce5f0] leading-relaxed">
                        {result.risk_description}
                      </div>

                      {result.top_contributing_factors.length > 0 && (
                        <div>
                          <span className="text-xs font-semibold text-white block mb-1.5">
                            Top Contributing Biomarkers:
                          </span>
                          <div className="space-y-1.5">
                            {result.top_contributing_factors.slice(0, 3).map((f, i) => (
                              <div
                                key={i}
                                className="flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg bg-[#0d1320]/80 border border-white/10"
                              >
                                <span className="truncate max-w-[155px] text-[#e2eaf4]">
                                  {f.feature}
                                </span>
                                <span
                                  className={`font-semibold tabular-nums ${
                                    f.direction === "increases_risk"
                                      ? "text-[#e99196]"
                                      : "text-[#6ba87b]"
                                  }`}
                                >
                                  {f.direction === "increases_risk" ? "+" : ""}
                                  {f.impact}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="pt-2.5 border-t border-white/10 flex items-start gap-2 text-[11px] text-[#a8b6c7]">
                        <Info className="size-3.5 text-[#92b8d8] shrink-0 mt-0.5" />
                        <span>{result.disclaimer}</span>
                      </div>
                    </div>
                  ) : !isSignedIn ? (
                    <div className="flex flex-col items-center justify-center text-center my-auto py-6 space-y-4">
                      <div className="size-12 rounded-full bg-[#5d91be]/20 border border-[#b2d5ef]/25 text-[#92b8d8] flex items-center justify-center">
                        <Lock className="size-5 shrink-0" />
                      </div>
                      <div className="space-y-1.5">
                        <h4 className="text-base font-bold font-display text-white">
                          Authentication Required
                        </h4>
                        <p className="text-xs text-[#a8b6c7] max-w-xs leading-relaxed">
                          To calculate statistical risk probabilities and run our validated machine learning pipeline, please complete the sign-in process.
                        </p>
                      </div>
                      <Link
                        href="/sign-in?redirect_url=/assessment"
                        className="clay-button-primary py-2.5 px-4 text-xs font-semibold flex items-center gap-2 active:scale-[0.97]"
                      >
                        <span>Sign In to Unlock Model</span>
                        <ArrowRight className="size-3.5 shrink-0" />
                      </Link>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center my-auto py-6">
                      <div className="size-12 rounded-full bg-[#6ba87b]/15 border border-[#6ba87b]/25 flex items-center justify-center text-[#6ba87b] mb-3.5">
                        <Activity className="size-6 shrink-0" />
                      </div>
                      <h4 className="text-base font-bold font-display text-white">
                        Awaiting Input Parameters
                      </h4>
                      <p className="text-xs text-[#a8b6c7] max-w-xs mt-1.5 leading-relaxed">
                        Adjust the parameters on the left and click &ldquo;Compute Statistical Risk&rdquo; to execute the live scikit-learn model inference.
                      </p>
                      {error && (
                        <div className="mt-4 p-3 rounded-lg bg-rose-950/60 border border-rose-400/30 text-rose-200 text-xs text-left">
                          <strong>Connection Notice:</strong> {error}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
