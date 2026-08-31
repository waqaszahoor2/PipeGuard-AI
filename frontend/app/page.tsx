"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  Activity,
  ArrowRight,
  BrainCircuit,
  ClipboardList,
  Droplets,
  Globe,
  HelpCircle,
  Layers,
  MapPin,
  ShieldCheck
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { HowToUseModal } from "@/components/HowToUseModal";

const PipelineGlobe = dynamic(() => import("@/components/PipelineGlobe").then((mod) => mod.PipelineGlobe), {
  ssr: false,
  loading: () => (
    <div className="grid h-[420px] w-full place-items-center rounded-2xl bg-slate-900/80 text-cyan-400">
      <div className="flex flex-col items-center gap-3">
        <Globe className="h-10 w-10 animate-spin text-cyan-400" />
        <p className="text-xs font-medium text-slate-300">Loading Interactive 3D Geospatial Engine…</p>
      </div>
    </div>
  )
});

const WORKING_FEATURES = [
  {
    title: "Historical Telemetry Dashboard",
    description: "Replayed hydraulic telemetry, pressure trends, flow rates, and risk metrics across distribution mains.",
    href: "/dashboard",
    icon: Activity,
    badge: "Analytics"
  },
  {
    title: "Leak Risk Simulator",
    description: "Simulate pressure drops, flow variations, and physical pipe vulnerability to evaluate leak risk scores.",
    href: "/leak-detection",
    icon: Droplets,
    badge: "Calculator"
  },
  {
    title: "3D Global Pipeline Map",
    description: "Interactive MapLibre 3D globe visualization featuring multi-country GeoJSON pipeline LineStrings and spatial asset inspection.",
    href: "/pipeline-map",
    icon: MapPin,
    badge: "Geospatial 3D"
  },
  {
    title: "Pipeline Asset Directory",
    description: "Searchable registry of synthetic distribution mains across Canada, USA, UK, Saudi Arabia, UAE, and Pakistan.",
    href: "/pipe-information",
    icon: Layers,
    badge: "Multi-Country Data"
  },
  {
    title: "Inspection Demo Workflow",
    description: "Simulated technician field log submissions, acoustic evidence records, and administrator review queues.",
    href: "/inspection-records",
    icon: ClipboardList,
    badge: "Field Workflows"
  },
  {
    title: "Model Card & Benchmarks",
    description: "Reproducible evaluation artifacts, Group-Aware event holdout methodology, and baseline classifier comparison.",
    href: "/model-information",
    icon: BrainCircuit,
    badge: "ML Evaluation"
  }
];

export default function HomePage() {
  const [modalOpen, setModalOpen] = useState(false);

  // Auto-open modal on first landing page visit
  useEffect(() => {
    if (typeof window !== "undefined") {
      const seen = localStorage.getItem("pipeguard_tutorial_seen_v1");
      if (!seen) {
        setModalOpen(true);
      }
    }
  }, []);

  const handleCloseModal = () => {
    setModalOpen(false);
    if (typeof window !== "undefined") {
      localStorage.setItem("pipeguard_tutorial_seen_v1", "true");
    }
  };

  return (
    <div className="min-h-screen bg-[#050b14] text-slate-100 selection:bg-cyan-500 selection:text-slate-950 font-sans antialiased">
      {/* Tutorial Popup Modal */}
      <HowToUseModal isOpen={modalOpen} onClose={handleCloseModal} />

      {/* Background Pipeline Glow Effect */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-cyan-600/20 via-blue-600/20 to-purple-600/10 blur-[120px]" />
        <div className="absolute top-1/3 -left-40 h-[400px] w-[400px] rounded-full bg-cyan-500/10 blur-[100px]" />
        <div className="absolute bottom-10 -right-40 h-[400px] w-[400px] rounded-full bg-blue-600/10 blur-[100px]" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-cyan-500/20 bg-[#050b14]/80 backdrop-blur-md px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Logo />
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/30 bg-cyan-950/40 px-3 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-950/70 transition min-h-[44px]"
            >
              <HelpCircle className="h-4 w-4 text-cyan-400" /> How to Use
            </button>

            <span className="hidden md:inline-flex rounded-full border border-cyan-400/30 bg-cyan-950/60 px-3 py-1 text-xs font-medium text-cyan-300">
              RESEARCH PROTOTYPE / SYNTHETIC DATA
            </span>

            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 text-xs font-semibold text-slate-950 shadow-[0_0_20px_rgba(6,182,212,0.4)] transition hover:opacity-90 min-h-[44px]"
            >
              Open Dashboard <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative mx-auto max-w-7xl px-6 pt-12 pb-16 lg:pt-16">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-950/40 px-3.5 py-1.5 text-xs font-medium text-cyan-300">
              <ShieldCheck className="h-4 w-4 text-cyan-400" />
              <span>Multi-Country Geospatial Telemetry Replay</span>
            </div>

            <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.1]">
              Geospatial Pipeline Infrastructure <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-cyan-200 bg-clip-text text-transparent">Intelligence</span>
            </h1>

            <p className="text-base font-normal text-slate-300 leading-relaxed sm:text-lg">
              Research prototype evaluating hydraulic telemetry replay, geospatial risk modeling, and spatial distribution asset inspection across 190 synthetic mains in Canada, USA, UK, Saudi Arabia, UAE, and Pakistan.
            </p>

            {/* Risk Indicator Badges */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <span className="flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-950/40 px-3 py-1 text-xs font-medium text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" /> Low Risk
              </span>
              <span className="flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-950/40 px-3 py-1 text-xs font-medium text-amber-400">
                <span className="h-2 w-2 rounded-full bg-amber-400" /> Medium Risk
              </span>
              <span className="flex items-center gap-1.5 rounded-lg border border-orange-500/30 bg-orange-950/40 px-3 py-1 text-xs font-medium text-orange-400">
                <span className="h-2 w-2 rounded-full bg-orange-400" /> High Risk
              </span>
              <span className="flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-950/40 px-3 py-1 text-xs font-medium text-rose-400">
                <span className="h-2 w-2 rounded-full bg-rose-400 animate-ping" /> Critical Action
              </span>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-4">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-6 py-3 text-sm font-semibold text-slate-950 shadow-[0_0_30px_rgba(6,182,212,0.4)] transition hover:scale-105 min-h-[44px]"
              >
                Open Dashboard
              </Link>
              <Link
                href="/pipeline-map"
                className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-slate-900/80 px-6 py-3 text-sm font-semibold text-cyan-300 shadow-lg backdrop-blur hover:bg-cyan-950/40 hover:border-cyan-400 min-h-[44px]"
              >
                <Globe className="h-4 w-4" /> Explore 3D Map
              </Link>
            </div>
          </div>

          {/* Interactive Globe Preview */}
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-cyan-500/30 bg-slate-900/70 p-3 shadow-[0_0_50px_rgba(6,182,212,0.15)] backdrop-blur-xl">
              <div className="flex items-center justify-between px-3 py-2 border-b border-cyan-500/20 mb-2">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-rose-500/80" />
                  <span className="h-3 w-3 rounded-full bg-amber-500/80" />
                  <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
                  <span className="ml-2 font-mono text-xs font-semibold text-cyan-300">MapLibre 3D Geospatial Engine</span>
                </div>
                <span className="text-[10px] font-semibold uppercase text-slate-400">Live Preview</span>
              </div>
              <div className="h-[420px] w-full overflow-hidden rounded-2xl">
                <PipelineGlobe />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Working Feature Showcase */}
      <section className="relative mx-auto max-w-7xl px-6 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Research & Demonstration Modules
          </h2>
          <p className="text-sm font-normal text-slate-400">
            Explore verified functional components operating on historical replay datasets.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {WORKING_FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <Link
                key={feat.href}
                href={feat.href}
                className="group relative flex flex-col justify-between rounded-2xl border border-cyan-500/20 bg-slate-900/60 p-6 shadow-xl backdrop-blur transition hover:-translate-y-1 hover:border-cyan-400/50 hover:bg-slate-900/90 hover:shadow-[0_0_30px_rgba(6,182,212,0.2)]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="grid h-12 w-12 place-items-center rounded-xl border border-cyan-400/30 bg-cyan-950/50 text-cyan-300 group-hover:scale-110 transition">
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="rounded-full border border-cyan-400/20 bg-cyan-950/40 px-2.5 py-0.5 text-[10px] font-semibold text-cyan-300 uppercase tracking-wider">
                      {feat.badge}
                    </span>
                  </div>

                  <h3 className="mt-5 text-lg font-semibold text-white group-hover:text-cyan-300 transition">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-xs font-normal leading-relaxed text-slate-400">
                    {feat.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center gap-1.5 text-xs font-semibold text-cyan-400 group-hover:translate-x-1 transition">
                  <span>Open Feature</span> <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Prototype Footer */}
      <footer className="border-t border-cyan-500/20 bg-[#03070d] px-6 py-8 text-center text-xs text-slate-400">
        <div className="mx-auto max-w-7xl space-y-3">
          <p className="font-semibold text-slate-300">
            PipeGuard AI — Geospatial Research Prototype (Synthetic Telemetry Replay)
          </p>
          <p className="text-[11px] font-normal leading-relaxed text-slate-500 max-w-3xl mx-auto">
            This project uses synthetic fixtures and historical replay data for algorithm benchmarking. Never claim real-time monitoring, confirmed physical leakage, autonomous control, or real municipal pipeline data.
          </p>
        </div>
      </footer>
    </div>
  );
}
