"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import {
  Activity,
  RefreshCw,
  Info,
  Lock,
  ArrowRight,
  Cpu,
  HeartPulse,
  ClipboardCheck,
} from "lucide-react";
import { ClayButton } from "@/components/ui/ClayButton";
import { Badge } from "@/components/ui/Badge";
import { predictPCOSRisk, AssessmentPredictionResponse } from "@/lib/api";
import "./AssessmentPreviewSection.css";

type ScreenId = "engine" | "awareness" | "assessment";
type ScreenSlot = "back" | "middle" | "front";

interface CharWordToken {
  chars: { char: string; delay: number }[];
}

function tokenizeCharReveal(text: string, startDelay: number, step: number): CharWordToken[] {
  let currentDelay = startDelay;
  return text.split(" ").map((word) => {
    const chars = Array.from(word).map((char) => {
      const delay = parseFloat(currentDelay.toFixed(3));
      currentDelay += step;
      return { char, delay };
    });
    currentDelay += step;
    return { chars };
  });
}

const TITLE_TEXT = "Experience the Inference Engine";
const SUBTITLE_TEXT =
  "Test yourself with your cycle, lifestyle, and family health indicators to receive a personalized PCOS risk insight in seconds.";

const TITLE_WORDS = tokenizeCharReveal(TITLE_TEXT, 0.0, 0.024);
const SUBTITLE_WORDS = tokenizeCharReveal(SUBTITLE_TEXT, 0.72, 0.007);

function renderCharWords(words: CharWordToken[]) {
  return (
    <span aria-hidden="true">
      {words.map((word, wordIdx) => (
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
          {wordIdx < words.length - 1 && " "}
        </React.Fragment>
      ))}
    </span>
  );
}

const SCREEN_META: Record<ScreenId, { shortLabel: string; url: string; badge: string; icon: React.ComponentType<{ className?: string }> }> = {
  engine: {
    shortLabel: "Inference Engine",
    url: "aavya.health/inference-engine",
    badge: "Interactive Test",
    icon: Cpu,
  },
  awareness: {
    shortLabel: "PCOS in India",
    url: "aavya.health/pcos-india",
    badge: "Context",
    icon: HeartPulse,
  },
  assessment: {
    shortLabel: "Self-Test",
    url: "aavya.health/self-assessment",
    badge: "Live",
    icon: ClipboardCheck,
  },
};

const FIELD_KEY_MAP: Record<string, number> = {
  age: 13,
  weight_kg: 14,
  height_cm: 15,
  cycle_regularity: 16,
  cycle_length_days: 17,
  weight_gain_flag: 18,
  hirsutism_flag: 19,
  skin_darkening_flag: 20,
  hair_loss_flag: 25,
  acne_flag: 26,
  family_history_pcos: 27,
  fast_food_flag: 28,
  regular_exercise_flag: 29,
};

function mapChangeToKeyIndices(field: string, value: string): number[] {
  const baseKey = FIELD_KEY_MAP[field] ?? 18;
  const lastChar = value.slice(-1);
  if (/^[0-9]$/.test(lastChar)) {
    const digitNum = parseInt(lastChar, 10);
    const topRowKey = digitNum === 0 ? 10 : digitNum;
    return [topRowKey, baseKey];
  }
  return [baseKey, 30];
}

export function AssessmentPreviewSection() {
  const { isSignedIn } = useUser();
  const router = useRouter();

  // Order: [back, middle, front]
  const [screenOrder, setScreenOrder] = useState<[ScreenId, ScreenId, ScreenId]>([
    "engine",
    "awareness",
    "assessment",
  ]);
  const [activeKeys, setActiveKeys] = useState<number[]>([]);
  const keyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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

  useEffect(() => {
    return () => {
      if (keyTimerRef.current) clearTimeout(keyTimerRef.current);
    };
  }, []);

  const triggerKeystrokes = (field: string, value: string) => {
    const indices = mapChangeToKeyIndices(field, value);
    setActiveKeys(indices);
    if (keyTimerRef.current) clearTimeout(keyTimerRef.current);
    keyTimerRef.current = setTimeout(() => {
      setActiveKeys([]);
    }, 220);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    triggerKeystrokes(field, value);
  };

  const bringScreenToFront = (id: ScreenId) => {
    setScreenOrder((prev) => {
      if (prev[2] === id) return prev;
      return [...prev.filter((item) => item !== id), id] as [ScreenId, ScreenId, ScreenId];
    });
  };

  const getSlot = (id: ScreenId): ScreenSlot => {
    if (screenOrder[2] === id) return "front";
    if (screenOrder[1] === id) return "middle";
    return "back";
  };

  const handleRunAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    triggerKeystrokes("regular_exercise_flag", "submit");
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

  const renderScreenHeader = (id: ScreenId) => {
    const meta = SCREEN_META[id];
    return (
      <div className="px-4 py-2 border-b border-[var(--border)]/60 bg-[var(--surface-primary)]/25 backdrop-blur-md flex items-center justify-between">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="size-2 rounded-full bg-[var(--deep-rose)]/65" />
          <span className="size-2 rounded-full bg-[var(--gold)]/65" />
          <span className="size-2 rounded-full bg-[var(--leaf)]/65" />
        </div>
        <span className="text-[11px] font-medium text-[var(--muted-foreground)]">{meta.url}</span>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--leaf)]">
          {meta.badge}
        </span>
      </div>
    );
  };

  const renderLeftPeekTrigger = (id: ScreenId, slot: ScreenSlot) => {
    if (slot === "front") return null;
    const meta = SCREEN_META[id];
    const Icon = meta.icon;
    return (
      <button
        type="button"
        onClick={() => bringScreenToFront(id)}
        className="aavya-left-peek-trigger"
        aria-label={`Switch to ${meta.shortLabel} screen`}
        title={`Tap to open ${meta.shortLabel}`}
      >
        <Icon className="size-3.5 shrink-0 text-[var(--primary)]" />
        <span className="aavya-left-peek-label">{meta.shortLabel}</span>
      </button>
    );
  };

  const renderScreenBody = (id: ScreenId) => {
    if (id === "engine") {
      return (
        <div className="p-3.5 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch lg:min-h-[452px]">
          <div className="lg:col-span-7">
            <div className="aavya-screen-panel p-4 sm:p-5 h-full flex flex-col justify-between space-y-4">
              <div>
                <div className="pb-3 mb-4 border-b border-[var(--border)]/70">
                  <h3 className="text-sm sm:text-base font-bold font-display text-[var(--foreground)]">
                    Inside the AAVYA Inference Engine
                  </h3>
                  <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                    Calibrated machine learning architecture tuned for non-invasive early PCOS risk screening
                  </p>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="p-3 rounded-xl bg-[var(--surface-secondary)]/45 border border-[var(--border)]/70">
                    <div className="font-semibold text-[var(--foreground)]">
                      1. Intelligent Clinical Imputation
                    </div>
                    <p className="text-[var(--muted-foreground)] mt-1 leading-relaxed">
                      Trained across clinical distributions so women can begin with everyday cycle, phenotypic, and family history cues without waiting for lab panels.
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--surface-secondary)]/45 border border-[var(--border)]/70">
                    <div className="font-semibold text-[var(--foreground)]">
                      2. Anthropometric &amp; Cycle Normalization
                    </div>
                    <p className="text-[var(--muted-foreground)] mt-1 leading-relaxed">
                      Automatically computes BMI from height and weight, scales cycle length variability, and evaluates hyperandrogenic symptoms together.
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-[var(--surface-secondary)]/45 border border-[var(--border)]/70">
                    <div className="font-semibold text-[var(--foreground)]">
                      3. 3-Generation Hereditary Weighting
                    </div>
                    <p className="text-[var(--muted-foreground)] mt-1 leading-relaxed">
                      Incorporates maternal and family PCOS history alongside Indian dietary and exercise contexts for calibrated (~97% cross-validated) risk stratification.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="aavya-screen-panel p-4 sm:p-5 h-full flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="pb-3 border-b border-[var(--border)]/70 flex items-center justify-between">
                  <span className="text-xs font-semibold text-[var(--muted-foreground)]">
                    Explainable Output
                  </span>
                  <Badge variant="sage">Non-Diagnostic</Badge>
                </div>
                <p className="text-xs text-[var(--foreground)] leading-relaxed">
                  Every prediction highlights the exact top contributing factors driving your score—distinguishing risk-elevating markers from protective habits.
                </p>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-[var(--background)]/55 border border-[var(--border)]/60">
                    <span className="text-[var(--foreground)]">Low / Moderate / Elevated</span>
                    <span className="font-semibold text-[var(--primary)]">3 Tiers</span>
                  </div>
                  <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-[var(--background)]/55 border border-[var(--border)]/60">
                    <span className="text-[var(--foreground)]">Probability Scale</span>
                    <span className="font-semibold tabular-nums text-[var(--leaf)]">0% – 100%</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => bringScreenToFront("assessment")}
                className="w-full clay-button-primary py-2.5 px-4 text-xs font-semibold flex items-center justify-center gap-2 active:scale-[0.97]"
              >
                <span>Open Interactive Self-Test</span>
                <ArrowRight className="size-3.5 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (id === "awareness") {
      return (
        <div className="p-3.5 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch lg:min-h-[452px]">
          <div className="lg:col-span-6">
            <div className="aavya-screen-panel p-4 sm:p-5 h-full flex flex-col justify-between space-y-4">
              <div>
                <div className="pb-3 mb-4 border-b border-[var(--border)]/70">
                  <h3 className="text-sm sm:text-base font-bold font-display text-[var(--foreground)]">
                    PCOS in India: Common Yet Overlooked
                  </h3>
                  <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                    Why accessible early awareness matters across Indian households
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[var(--surface-highlight)]/55 border border-[var(--deep-rose)]/35 mb-3">
                  <div className="text-2xl font-extrabold font-display text-[var(--foreground)]">
                    1 in 5 Indian Women
                  </div>
                  <p className="text-xs text-[var(--muted-foreground)] mt-1 leading-relaxed">
                    Experience PCOS during their reproductive years, yet widespread stigma and normalized irregular cycles often delay screening for years.
                  </p>
                </div>

                <p className="text-xs text-[var(--foreground)] leading-relaxed">
                  PCOS extends well beyond ovarian health—it shapes insulin sensitivity, metabolic balance, dermatological symptoms, and long-term endocrine wellbeing across generations.
                </p>
              </div>

              <div className="pt-2 border-t border-[var(--border)]/60 text-[11px] text-[var(--muted-foreground)]">
                Early visibility helps women consult gynecologists and endocrinologists with structured symptom timelines.
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aavya-screen-panel p-4 sm:p-5 h-full flex flex-col justify-between space-y-4">
              <div>
                <div className="pb-3 mb-3 border-b border-[var(--border)]/70">
                  <h3 className="text-sm sm:text-base font-bold font-display text-[var(--foreground)]">
                    How Today&apos;s Lifestyle Amplifies Risk
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <div className="p-2.5 rounded-xl bg-[var(--surface-secondary)]/45 border border-[var(--border)]/70">
                    <div className="font-semibold text-[var(--foreground)]">Processed &amp; Fast Foods</div>
                    <p className="text-[11px] text-[var(--muted-foreground)] mt-1 leading-snug">
                      High-glycemic snacks trigger recurring insulin spikes that drive androgen excess.
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[var(--surface-secondary)]/45 border border-[var(--border)]/70">
                    <div className="font-semibold text-[var(--foreground)]">Sedentary Workdays</div>
                    <p className="text-[11px] text-[var(--muted-foreground)] mt-1 leading-snug">
                      Long screen hours without weekly movement lower glucose uptake and metabolic resilience.
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[var(--surface-secondary)]/45 border border-[var(--border)]/70">
                    <div className="font-semibold text-[var(--foreground)]">Sleep &amp; Chronic Stress</div>
                    <p className="text-[11px] text-[var(--muted-foreground)] mt-1 leading-snug">
                      Irregular sleep schedules elevate cortisol and disrupt monthly ovulatory signaling.
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[var(--surface-secondary)]/45 border border-[var(--border)]/70">
                    <div className="font-semibold text-[var(--foreground)]">Hereditary Interaction</div>
                    <p className="text-[11px] text-[var(--muted-foreground)] mt-1 leading-snug">
                      Modern urban habits frequently unmask familial PCOS predisposition earlier in life.
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => bringScreenToFront("assessment")}
                className="w-full clay-button-primary py-2.5 px-4 text-xs font-semibold flex items-center justify-center gap-2 active:scale-[0.97]"
              >
                <span>Test Your Lifestyle &amp; Cycle Factors</span>
                <ArrowRight className="size-3.5 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      );
    }

    // Default Front Screen: Complete Interactive Assessment
    return (
      <div className="p-3.5 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch lg:min-h-[452px]">
        {/* Interactive Form Card */}
        <div className="lg:col-span-7">
          <div className="aavya-screen-panel p-4 sm:p-5 h-full">
            <div className="pb-3 mb-4 border-b border-[var(--border)]/75">
              <h3 className="text-sm sm:text-base font-bold font-display text-[var(--foreground)]">
                Preliminary Parameter Input
              </h3>
              <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                Select sample clinical and lifestyle attributes
              </p>
            </div>

            <form onSubmit={handleRunAssessment} className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">
                    Age (yrs)
                  </label>
                  <input
                    type="number"
                    value={formData.age}
                    onChange={(e) => handleInputChange("age", e.target.value)}
                    className="w-full text-xs sm:text-sm px-3 py-2 rounded-lg bg-[var(--background)]/75 border border-[var(--border)] text-[var(--foreground)] tabular-nums focus:outline-none focus:ring-1 focus:ring-[var(--primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">
                    Weight (kg)
                  </label>
                  <input
                    type="number"
                    value={formData.weight_kg}
                    onChange={(e) => handleInputChange("weight_kg", e.target.value)}
                    className="w-full text-xs sm:text-sm px-3 py-2 rounded-lg bg-[var(--background)]/75 border border-[var(--border)] text-[var(--foreground)] tabular-nums focus:outline-none focus:ring-1 focus:ring-[var(--primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">
                    Height (cm)
                  </label>
                  <input
                    type="number"
                    value={formData.height_cm}
                    onChange={(e) => handleInputChange("height_cm", e.target.value)}
                    className="w-full text-xs sm:text-sm px-3 py-2 rounded-lg bg-[var(--background)]/75 border border-[var(--border)] text-[var(--foreground)] tabular-nums focus:outline-none focus:ring-1 focus:ring-[var(--primary)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">
                    Menstrual Cycle
                  </label>
                  <select
                    value={formData.cycle_regularity}
                    onChange={(e) => handleInputChange("cycle_regularity", e.target.value)}
                    className="w-full text-xs sm:text-sm px-3 py-2 rounded-lg bg-[var(--background)]/75 border border-[var(--border)] text-[var(--foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--primary)]"
                  >
                    <option value="Regular">Regular</option>
                    <option value="Irregular">Irregular</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">
                    Avg. Cycle Days
                  </label>
                  <input
                    type="number"
                    value={formData.cycle_length_days}
                    onChange={(e) => handleInputChange("cycle_length_days", e.target.value)}
                    className="w-full text-xs sm:text-sm px-3 py-2 rounded-lg bg-[var(--background)]/75 border border-[var(--border)] text-[var(--foreground)] tabular-nums focus:outline-none focus:ring-1 focus:ring-[var(--primary)]"
                  />
                </div>
              </div>

              {/* Binary Symptom Checkboxes */}
              <div className="pt-2">
                <span className="block text-xs font-semibold text-[var(--foreground)] mb-2">
                  Observed Physical &amp; Hereditary Factors
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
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
                        className={`text-left px-3 py-2 rounded-lg border text-xs transition-colors duration-150 flex items-center justify-between gap-2 active:scale-[0.97] ${
                          isYes
                            ? "bg-[var(--surface-highlight)]/70 border-[var(--deep-rose)] text-[var(--foreground)] font-semibold shadow-xs"
                            : "bg-[var(--surface-secondary)]/45 border-[var(--border)] text-[var(--muted-foreground)] hover:border-[var(--deep-rose)]/40"
                        }`}
                      >
                        <span className="leading-snug">{item.label}</span>
                        <span
                          className={`size-2 rounded-full shrink-0 ${
                            isYes ? "bg-[var(--primary)]" : "bg-neutral-300"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3">
                {!isSignedIn ? (
                  <Link
                    href="/sign-in?redirect_url=/assessment"
                    className="w-full clay-button-primary py-3 text-xs font-semibold flex items-center justify-center gap-2 active:scale-[0.97]"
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
        </div>

        {/* Real-Time Prediction Result Card */}
        <div className="lg:col-span-5">
          <div className="aavya-screen-panel p-4 sm:p-5 flex flex-col justify-between h-full min-h-[320px]">
            {result ? (
              <div className="space-y-5 animate-in fade-in duration-300">
                <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
                  <span className="text-xs font-semibold text-[var(--muted-foreground)]">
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

                {/* Big Percentage Display */}
                <div className="text-center py-2">
                  <div className="text-5xl font-extrabold font-display tabular-nums text-[var(--foreground)]">
                    {result.risk_percentage}%
                  </div>
                  <div className="text-xs text-[var(--muted-foreground)] mt-1 font-medium">
                    Calibrated Model Probability
                  </div>
                </div>

                {/* Context Description */}
                <div className="p-3.5 rounded-xl bg-[var(--surface-secondary)]/65 border border-[var(--border)] text-xs text-[var(--foreground)] leading-relaxed">
                  {result.risk_description}
                </div>

                {/* Contributing Factors */}
                {result.top_contributing_factors.length > 0 && (
                  <div>
                    <span className="text-xs font-semibold text-[var(--foreground)] block mb-2">
                      Top Contributing Biomarkers:
                    </span>
                    <div className="space-y-1.5">
                      {result.top_contributing_factors.slice(0, 3).map((f, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg bg-[var(--background)]/75 border border-[var(--border)]"
                        >
                          <span className="truncate max-w-[200px] text-[var(--foreground)]">
                            {f.feature}
                          </span>
                          <span
                            className={`font-semibold tabular-nums ${
                              f.direction === "increases_risk"
                                ? "text-[var(--primary)]"
                                : "text-[var(--leaf)]"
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

                {/* Medical Disclaimer Guarantee */}
                <div className="pt-3 border-t border-[var(--border)] flex items-start gap-2 text-[11px] text-[var(--muted-foreground)]">
                  <Info className="size-3.5 text-[var(--primary)] shrink-0 mt-0.5" />
                  <span>{result.disclaimer}</span>
                </div>
              </div>
            ) : !isSignedIn ? (
              <div className="flex flex-col items-center justify-center text-center my-auto py-8 space-y-4">
                <div className="size-14 rounded-full bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center">
                  <Lock className="size-6 shrink-0 text-[var(--primary)]" />
                </div>
                <div className="space-y-1.5">
                  <h4 className="text-base font-bold font-display text-[var(--foreground)]">
                    Authentication Required
                  </h4>
                  <p className="text-xs text-[var(--muted-foreground)] max-w-xs leading-relaxed">
                    To calculate statistical risk probabilities and run our validated machine learning pipeline, please complete the sign-in process.
                  </p>
                </div>
                <Link
                  href="/sign-in?redirect_url=/assessment"
                  className="clay-button-primary py-2.5 px-5 text-xs font-semibold flex items-center gap-2 active:scale-[0.97]"
                >
                  <span>Sign In to Unlock Model</span>
                  <ArrowRight className="size-3.5 shrink-0" />
                </Link>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center my-auto py-8">
                <div className="size-14 rounded-full bg-[var(--secondary)]/70 flex items-center justify-center text-[var(--leaf)] mb-4">
                  <Activity className="size-7 shrink-0" />
                </div>
                <h4 className="text-base font-bold font-display text-[var(--foreground)]">
                  Awaiting Input Parameters
                </h4>
                <p className="text-xs text-[var(--muted-foreground)] max-w-xs mt-1 leading-relaxed">
                  Adjust the parameters on the left and click &ldquo;Compute Statistical Risk&rdquo; to execute the live scikit-learn model inference.
                </p>
                {error && (
                  <div className="mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs text-left">
                    <strong>Connection Notice:</strong> {error}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <section
      id="assessment-preview"
      className="py-14 lg:py-16 border-t border-[var(--border)] bg-[var(--surface-primary)]/20 relative overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center mb-6 lg:mb-10">
          <h2
            className="text-3xl sm:text-4xl font-bold font-display text-[var(--foreground)]"
            aria-label={TITLE_TEXT}
          >
            {renderCharWords(TITLE_WORDS)}
          </h2>
          <p
            className="text-sm sm:text-base text-[var(--muted-foreground)] mt-2.5 mx-auto"
            aria-label={SUBTITLE_TEXT}
          >
            {renderCharWords(SUBTITLE_WORDS)}
          </p>
        </div>

        {/* Mobile/Tablet Screen Switcher (Desktop uses left-side stacked screen taps) */}
        <div className="flex lg:hidden flex-wrap justify-center gap-2 mb-4">
          {(["engine", "awareness", "assessment"] as ScreenId[]).map((id) => {
            const isFront = screenOrder[2] === id;
            const meta = SCREEN_META[id];
            return (
              <button
                key={id}
                type="button"
                onClick={() => bringScreenToFront(id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  isFront
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]"
                    : "bg-[var(--surface-secondary)]/60 border-[var(--border)] text-[var(--foreground)]"
                }`}
              >
                {meta.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Interactive 3-Screen Sequential Stack + Live Keystroke Laptop Keyboard */}
        <div className="aavya-cascade-stage">
          <div className="aavya-screens-stack">
            {(["engine", "awareness", "assessment"] as ScreenId[]).map((id) => {
              const slot = getSlot(id);
              const isFront = slot === "front";
              return (
                <div
                  key={id}
                  className={`aavya-screen-slot aavya-screen-slot--${slot}`}
                >
                  {renderLeftPeekTrigger(id, slot)}
                  <div
                    className={isFront ? "" : "pointer-events-none select-none"}
                    aria-hidden={!isFront}
                    inert={!isFront}
                  >
                    {renderScreenHeader(id)}
                    {renderScreenBody(id)}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Horizontally Aligned 3D Metallic Keyboard + Trackpad Deck (Live Keystrokes) */}
          <div className="aavya-laptop-deck-wrap" aria-hidden="true">
            <div className="aavya-laptop-deck">
              <div className="aavya-keyboard-well">
                {[0, 1, 2].map((row) => (
                  <div key={row} className="aavya-key-row">
                    {Array.from({ length: 12 }).map((_, col) => {
                      const keyIdx = row * 12 + col;
                      const isActive = activeKeys.includes(keyIdx);
                      return (
                        <span
                          key={col}
                          className={`aavya-key ${isActive ? "aavya-key--active" : ""}`}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
              <div className="aavya-trackpad" />
            </div>
          </div>

          {/* Glossy Surface Reflection */}
          <div className="aavya-laptop-reflection" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
