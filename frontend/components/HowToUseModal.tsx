"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Droplets,
  MapPin,
  X
} from "lucide-react";

interface HowToUseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const STEPS = [
  {
    step: 1,
    title: "Historical Telemetry Dashboard",
    icon: Activity,
    badge: "Filter & Monitor",
    description:
      "Filter hydraulic telemetry by country (Canada, USA, UK, Saudi Arabia, UAE, Pakistan), Pakistani cities (Karachi, Lahore, Islamabad, Rawalpindi, Peshawar, Quetta, Faisalabad, Multan, Hyderabad), zone, status, and risk level.",
    highlights: [
      "Select pressure zones to filter dynamic averages for pressure, flow, and pipe age.",
      "Identify high-risk segments and critical action items across 190 distribution mains.",
      "Review 24-hour diurnal pressure and flow rate replay trends."
    ]
  },
  {
    step: 2,
    title: "Leak Vulnerability Risk Calculator",
    icon: Droplets,
    badge: "Scenario Simulator",
    description:
      "Simulate pressure drops, flow variations, and physical pipe vulnerability parameters to calculate research risk scores.",
    highlights: [
      "Use one-click baseline scenario presets (Normal Baseline, Minor Flow Anomaly, Major Pressure Loss, Aged Cast Iron).",
      "Load historical replay or synthetic demonstration telemetry from any monitored asset in the 6-country registry.",
      "Generate downloadable anomaly TXT report files for field review."
    ]
  },
  {
    step: 3,
    title: "Geospatial 3D Pipeline Map",
    icon: MapPin,
    badge: "Interactive 3D & 2D",
    description:
      "Explore 3D globe and city network LineStrings color-coded by risk (green=low, amber=medium, orange=high, red=critical).",
    highlights: [
      "Toggle between Interactive 3D Map and 2D Table View.",
      "Fly directly to city networks upon selecting country or city filters.",
      "Automatic WebGL fallback seamlessly switches to 2D Leaflet map if 3D acceleration is unavailable."
    ]
  },
  {
    step: 4,
    title: "Assets Directory & Inspection Workflow",
    icon: ClipboardList,
    badge: "Field Records & Model",
    description:
      "Search asset profiles, test technician field observation workflows, and review model evaluation benchmarks.",
    highlights: [
      "Auto-select asset details via URL search deep-links (e.g. ?search=PAK-LHR-001).",
      "Synchronize Public, Technician (Tech #402), and Admin demo role modes.",
      "Export CSV asset logs and inspect reproducible model cards and evaluation metrics."
    ]
  }
];

export function HowToUseModal({ isOpen, onClose }: HowToUseModalProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  // Store previously focused element to restore on close
  useEffect(() => {
    if (isOpen) {
      triggerRef.current = document.activeElement as HTMLElement;
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
      if (triggerRef.current) {
        triggerRef.current.focus();
      }
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Handle keyboard events (Escape to close, Tab focus trap)
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    },
    [isOpen, onClose]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  if (!isOpen) return null;

  const stepData = STEPS[currentStep];
  const StepIcon = stepData.icon;
  const isLast = currentStep === STEPS.length - 1;

  const handleNext = () => {
    if (isLast) {
      onClose();
    } else {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(0, prev - 1));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/80 p-0 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="how-to-use-title"
    >
      <div
        ref={dialogRef}
        className="relative w-full max-w-lg rounded-t-3xl sm:rounded-3xl border border-cyan-500/30 bg-[#091322] p-6 text-slate-100 shadow-[0_0_50px_rgba(6,182,212,0.25)] focus:outline-none max-h-[90vh] overflow-y-auto"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close tutorial dialog"
          className="absolute right-4 top-4 grid min-h-[44px] min-w-[44px] place-items-center rounded-xl text-slate-400 hover:bg-white/10 hover:text-white transition"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 pr-10">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-cyan-400/30 bg-cyan-950/60 text-cyan-300">
            <StepIcon className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs font-medium tracking-wider uppercase text-cyan-400">
              Step {stepData.step} of {STEPS.length} — {stepData.badge}
            </span>
            <h2 id="how-to-use-title" className="text-xl font-bold text-white">
              {stepData.title}
            </h2>
          </div>
        </div>

        {/* Content Body */}
        <div className="mt-5 space-y-4">
          <p className="text-sm font-normal leading-relaxed text-slate-300">
            {stepData.description}
          </p>

          <ul className="space-y-2 rounded-2xl border border-cyan-500/20 bg-slate-900/60 p-4 text-xs font-normal text-slate-300">
            {stepData.highlights.map((h, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                <span className="leading-normal">{h}</span>
              </li>
            ))}
          </ul>

          <div className="rounded-xl border border-amber-500/30 bg-amber-950/30 p-3 text-xs font-normal leading-relaxed text-amber-200">
            <strong>Research Disclosure:</strong> All findings and risk evaluations are synthetic algorithm estimations based on historical replay or synthetic demonstration telemetry. PipeGuard AI does not confirm physical pipeline leakage or real municipal utility damage.
          </div>
        </div>

        {/* Step Indicator dots */}
        <div className="mt-6 flex items-center justify-center gap-1.5">
          {STEPS.map((s, idx) => (
            <button
              key={s.step}
              type="button"
              onClick={() => setCurrentStep(idx)}
              aria-label={`Go to step ${s.step}`}
              className={`h-2 rounded-full transition-all ${
                idx === currentStep ? "w-6 bg-cyan-400" : "w-2 bg-slate-700 hover:bg-slate-500"
              }`}
            />
          ))}
        </div>

        {/* Action Controls */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-medium text-slate-400 hover:text-slate-200 transition min-h-[44px] px-3"
          >
            Skip Tutorial
          </button>

          <div className="flex items-center gap-2">
            {currentStep > 0 && (
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 min-h-[44px]"
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
            )}

            {isLast ? (
              <Link
                href="/dashboard"
                onClick={onClose}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-2.5 text-xs font-semibold text-slate-950 shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:opacity-90 min-h-[44px]"
              >
                Open Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400 transition min-h-[44px]"
              >
                Next <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
