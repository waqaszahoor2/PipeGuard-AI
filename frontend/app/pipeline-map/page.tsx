"use client";

import {
  AlertCircle,
  Filter,
  MapPin,
  RefreshCw,
  Table as TableIcon,
  X
} from "lucide-react";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { usePipelineData } from "@/providers/PipelineDataProvider";
import {
  getUniqueCountries,
  getUniqueCities,
  getUniqueZones,
  type PipelineAsset
} from "@/lib/pipeline-data";

const MapLibreMapClient = dynamic(() => import("@/components/MapLibreMapClient"), {
  ssr: false,
  loading: () => (
    <div className="grid h-[520px] w-full place-items-center rounded-2xl bg-slate-100 dark:bg-slate-900">
      <div className="flex flex-col items-center gap-3">
        <RefreshCw className="h-8 w-8 animate-spin text-blue-600 dark:text-cyan-300" />
        <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
          Loading MapLibre 3D Geospatial Engine…
        </p>
      </div>
    </div>
  )
});

export default function PipelineMapPage() {
  const { records, loading, error, reload } = usePipelineData();

  // Local route-scoped filters
  const [countryFilter, setCountryFilter] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [zoneFilter, setZoneFilter] = useState("");
  const [riskFilter, setRiskFilter] = useState("");
  const [materialFilter, setMaterialFilter] = useState("");

  const [selectedPipe, setSelectedPipe] = useState<PipelineAsset | null>(null);
  const [viewMode, setViewMode] = useState<"map" | "table">("map");
  const [activeEngine, setActiveEngine] = useState<"Interactive 3D Map" | "2D Map Fallback">("Interactive 3D Map");

  const countries = useMemo(() => getUniqueCountries(records), [records]);
  const cities = useMemo(() => getUniqueCities(records, countryFilter), [records, countryFilter]);
  const zones = useMemo(() => getUniqueZones(records, cityFilter, countryFilter), [records, cityFilter, countryFilter]);
  const materials = useMemo(() => Array.from(new Set(records.map((p) => p.material))).sort(), [records]);
  const riskLevels = ["Low", "Medium", "High", "Critical"];

  const filteredRecords = useMemo(() => {
    return records.filter((p) => {
      const matchCountry = !countryFilter || p.country === countryFilter;
      const matchCity = !cityFilter || p.city === cityFilter;
      const matchZone = !zoneFilter || p.zone === zoneFilter;
      const matchMaterial = !materialFilter || p.material === materialFilter;
      const matchRisk = !riskFilter || p.risk_level === riskFilter;
      return matchCountry && matchCity && matchZone && matchMaterial && matchRisk;
    });
  }, [records, countryFilter, cityFilter, zoneFilter, materialFilter, riskFilter]);

  const activeSelectedPipe = selectedPipe || filteredRecords[0] || records[0] || null;

  const resetFilters = () => {
    setCountryFilter("");
    setCityFilter("");
    setZoneFilter("");
    setRiskFilter("");
    setMaterialFilter("");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-3xl">
            Geospatial Pipeline Risk Map
          </h2>
          <p className="mt-1 text-sm font-normal text-slate-600 dark:text-slate-300">
            Interactive spatial layout of water distribution mains, multi-country city networks, and risk classifications.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* View Toggle */}
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800">
            <button
              onClick={() => setViewMode("map")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === "map"
                  ? "bg-white text-blue-600 shadow dark:bg-slate-700 dark:text-cyan-300"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              <MapPin className="h-3.5 w-3.5" /> Interactive Map
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                viewMode === "table"
                  ? "bg-white text-blue-600 shadow dark:bg-slate-700 dark:text-cyan-300"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              <TableIcon className="h-3.5 w-3.5" /> 2D Table View
            </button>
          </div>
          <span className="badge-demo">{activeEngine}</span>
        </div>
      </div>

      {/* Filter Bar */}
      <section className="card p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <Filter className="h-4 w-4 text-blue-600 dark:text-cyan-300" /> Filter Map Assets:
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              className="input py-1.5 text-xs"
              value={countryFilter}
              onChange={(e) => {
                setCountryFilter(e.target.value);
                setCityFilter("");
                setZoneFilter("");
              }}
              aria-label="Filter map by country"
            >
              <option value="">All Countries ({countries.length})</option>
              {countries.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              className="input py-1.5 text-xs"
              value={cityFilter}
              onChange={(e) => {
                setCityFilter(e.target.value);
                setZoneFilter("");
              }}
              aria-label="Filter map by city"
            >
              <option value="">All Cities ({cities.length})</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              className="input py-1.5 text-xs"
              value={zoneFilter}
              onChange={(e) => setZoneFilter(e.target.value)}
              aria-label="Filter map by zone"
            >
              <option value="">All Zones</option>
              {zones.map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
            </select>

            <select
              className="input py-1.5 text-xs"
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              aria-label="Filter map by risk level"
            >
              <option value="">All Risk Levels</option>
              {riskLevels.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>

            <select
              className="input py-1.5 text-xs"
              value={materialFilter}
              onChange={(e) => setMaterialFilter(e.target.value)}
              aria-label="Filter map by material"
            >
              <option value="">All Materials</option>
              {materials.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>

            {(countryFilter || cityFilter || zoneFilter || riskFilter || materialFilter) && (
              <button
                onClick={resetFilters}
                className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline dark:text-cyan-300"
              >
                <X className="h-3.5 w-3.5" /> Reset
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Main Container */}
      <div className="grid gap-6 xl:grid-cols-[1.4fr_.6fr]">
        {/* Map / Table Primary View */}
        <section className="card p-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300">
              Displaying {filteredRecords.length} Assets on Map
            </span>

            {/* Map Legend */}
            <div className="flex items-center gap-3 text-[11px] font-bold">
              <span className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Low
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Med
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-orange-500" /> High
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> Critical
              </span>
            </div>
          </div>

          {loading ? (
            <div className="grid h-[520px] w-full place-items-center rounded-2xl bg-slate-100 dark:bg-slate-900">
              <div className="flex flex-col items-center gap-3">
                <RefreshCw className="h-8 w-8 animate-spin text-blue-600 dark:text-cyan-300" />
                <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                  Loading MapLibre 3D Geospatial Engine…
                </p>
              </div>
            </div>
          ) : error && records.length === 0 ? (
            <div className="grid h-[520px] w-full place-items-center rounded-2xl border border-rose-300 bg-rose-50 p-6 text-center text-rose-900 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
              <div>
                <AlertCircle className="mx-auto h-10 w-10 text-rose-600 dark:text-rose-400" />
                <p className="mt-3 text-sm font-bold">{error}</p>
                <button
                  onClick={reload}
                  className="mt-4 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white shadow hover:bg-rose-500"
                >
                  Retry Loading Map Data
                </button>
              </div>
            </div>
          ) : viewMode === "map" ? (
            <div className="h-[520px] w-full">
              <MapLibreMapClient
                pipes={filteredRecords}
                selectedPipe={activeSelectedPipe}
                onSelectPipe={(pipe) => setSelectedPipe(pipe)}
                countryFilter={countryFilter}
                cityFilter={cityFilter}
                onEngineChange={(e) => setActiveEngine(e)}
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 dark:bg-slate-800">
                  <tr>
                    <th className="p-3 font-extrabold">Pipe ID</th>
                    <th className="p-3 font-extrabold">City / Country</th>
                    <th className="p-3 font-extrabold">Location</th>
                    <th className="p-3 font-extrabold">Zone</th>
                    <th className="p-3 font-extrabold">Risk</th>
                    <th className="p-3 font-extrabold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700/60">
                  {filteredRecords.map((p) => {
                    const id = p.pipe_id || p.id;
                    const rLevel = p.risk_level || p.riskLevel;
                    const rScore = p.risk_score || p.riskScore;
                    return (
                      <tr
                        key={id}
                        onClick={() => setSelectedPipe(p)}
                        className={`cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-950/30 ${
                          (activeSelectedPipe?.pipe_id || activeSelectedPipe?.id) === id
                            ? "bg-blue-50 font-bold dark:bg-blue-950/50"
                            : ""
                        }`}
                      >
                        <td className="p-3 font-mono font-bold text-blue-600 dark:text-cyan-300">{id}</td>
                        <td className="p-3 font-semibold">{p.city || "Calgary"}, {p.countryCode || "CAN"}</td>
                        <td className="p-3">{p.location}</td>
                        <td className="p-3">{p.zone}</td>
                        <td className="p-3">
                          <span
                            className={`inline-flex rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                              rLevel === "Critical"
                                ? "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200"
                                : rLevel === "High"
                                ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200"
                                : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
                            }`}
                          >
                            {rLevel} ({rScore})
                          </span>
                        </td>
                        <td className="p-3">
                          <button
                            onClick={() => setSelectedPipe(p)}
                            className="text-xs font-semibold text-blue-600 hover:underline dark:text-cyan-300"
                          >
                            Inspect
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Selected Asset Details Inspector */}
        <aside className="card p-5">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Spatial Asset Inspector</h3>
          {activeSelectedPipe ? (
            <div className="mt-4 space-y-4">
              <div className="rounded-xl bg-slate-100 p-4 dark:bg-slate-800">
                <div className="font-mono text-sm font-bold text-blue-600 dark:text-cyan-300">
                  {activeSelectedPipe.pipe_id || activeSelectedPipe.id}
                </div>
                <div className="mt-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {activeSelectedPipe.location} ({activeSelectedPipe.city || "Calgary"}, {activeSelectedPipe.country || "Canada"})
                </div>
              </div>

              <dl className="grid gap-2.5 text-xs sm:grid-cols-2">
                <div className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-700">
                  <dt className="text-slate-500">Country / City</dt>
                  <dd className="mt-0.5 font-bold">{activeSelectedPipe.city || "Calgary"}, {activeSelectedPipe.country || "Canada"}</dd>
                </div>
                <div className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-700">
                  <dt className="text-slate-500">Zone</dt>
                  <dd className="mt-0.5 font-bold">{activeSelectedPipe.zone}</dd>
                </div>
                <div className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-700">
                  <dt className="text-slate-500">Coordinates</dt>
                  <dd className="mt-0.5 font-mono font-bold">
                    {activeSelectedPipe.latitude.toFixed(4)}, {activeSelectedPipe.longitude.toFixed(4)}
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-700">
                  <dt className="text-slate-500">Material & Size</dt>
                  <dd className="mt-0.5 font-bold">
                    {activeSelectedPipe.material} ({activeSelectedPipe.diameter_mm || activeSelectedPipe.diameterMm} mm)
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-700">
                  <dt className="text-slate-500">Pressure</dt>
                  <dd className="mt-0.5 font-mono font-bold text-blue-600 dark:text-cyan-300">
                    {(activeSelectedPipe.pressure_bar || activeSelectedPipe.pressureBar)?.toFixed(1)} bar
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-700">
                  <dt className="text-slate-500">Flow Rate</dt>
                  <dd className="mt-0.5 font-mono font-bold text-cyan-600 dark:text-cyan-300">
                    {(activeSelectedPipe.flow_rate_lps || activeSelectedPipe.flowRate)?.toFixed(1)} L/s
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 sm:col-span-2">
                  <dt className="text-slate-500">Operational Status</dt>
                  <dd className="mt-0.5 font-bold">{activeSelectedPipe.operational_status || activeSelectedPipe.operationalStatus}</dd>
                </div>
              </dl>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/50">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-500">Risk Assessment Score</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {activeSelectedPipe.risk_score || activeSelectedPipe.riskScore} / 100 ({activeSelectedPipe.risk_level || activeSelectedPipe.riskLevel})
                  </span>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                  <div
                    className={`h-full rounded-full ${
                      activeSelectedPipe.risk_level === "Critical"
                        ? "bg-rose-500"
                        : activeSelectedPipe.risk_level === "High"
                        ? "bg-amber-500"
                        : "bg-emerald-500"
                    }`}
                    style={{ width: `${activeSelectedPipe.risk_score || activeSelectedPipe.riskScore}%` }}
                  />
                </div>
              </div>

              <a
                href={`/pipe-information?search=${activeSelectedPipe.pipe_id || activeSelectedPipe.id}`}
                className="mt-2 block w-full rounded-xl bg-slate-900 py-2.5 text-center text-xs font-extrabold text-white hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700"
              >
                Open Full Asset Directory Profile →
              </a>
            </div>
          ) : (
            <p className="mt-4 text-xs text-slate-500">
              Click any map marker or table row to inspect pipeline coordinates and risk attributes.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
