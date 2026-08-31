import { describe, expect, it } from "vitest";
import { renderHook, act } from "@testing-library/react";
import React from "react";
import {
  adapterToNormalizedPipelineAsset,
  convertToCSV,
  getPipelineStats,
  getUniqueCities,
  getUniqueCountries,
  getUniqueZones,
  normalizePipelineAssets,
  PipelineAssetSchema
} from "@/lib/pipeline-data";
import { DemoAuthProvider, useDemoAuth } from "@/providers/DemoAuthProvider";

describe("PipeGuard AI Comprehensive Unit Test Suite", () => {
  it("1. Normalizes multi-country dataset and extracts country, city, and geometry attributes", () => {
    const rawAsset = {
      id: "USA-HOU-001",
      pipe_id: "USA-HOU-001",
      countryCode: "USA",
      country: "USA",
      city: "Houston",
      location: "Texas Ave & Main St, Houston",
      zone: "DOWNTOWN HOUSTON",
      latitude: 29.7604,
      longitude: -95.3698,
      installation_year: 1985,
      pipe_age: 41,
      material: "Steel",
      diameter_mm: 350,
      length_m: 210.0,
      max_capacity_lps: 400,
      pressure_bar: 4.2,
      flow_rate_lps: 220.0,
      temperature_c: 21.0,
      operational_status: "Active",
      inspection_status: "Passed",
      risk_score: 15,
      risk_level: "Low",
      last_inspection_date: "2026-05-15",
      dataOrigin: "synthetic_demo",
      geometry: {
        type: "LineString",
        coordinates: [
          [-95.3698, 29.7604],
          [-95.3648, 29.7634]
        ]
      }
    };

    const normalized = adapterToNormalizedPipelineAsset(rawAsset);
    const parsed = PipelineAssetSchema.safeParse(normalized);

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.country).toBe("USA");
      expect(parsed.data.city).toBe("Houston");
      expect(parsed.data.geometry?.type).toBe("LineString");
      expect(parsed.data.dataOrigin).toBe("synthetic_demo");
    }
  });

  it("2. Correctly filters unique countries, cities, and zones", () => {
    const mockAssets = [
      adapterToNormalizedPipelineAsset({ id: "CAN-CGY-001", country: "Canada", city: "Calgary", zone: "DOWNTOWN" }),
      adapterToNormalizedPipelineAsset({ id: "USA-HOU-001", country: "USA", city: "Houston", zone: "ENERGY CORRIDOR" }),
      adapterToNormalizedPipelineAsset({ id: "GBR-BHM-001", country: "United Kingdom", city: "Birmingham", zone: "CITY CENTRE" })
    ];

    const countries = getUniqueCountries(mockAssets);
    expect(countries).toEqual(["Canada", "USA", "United Kingdom"]);

    const usaCities = getUniqueCities(mockAssets, "USA");
    expect(usaCities).toEqual(["Houston"]);

    const calgaryZones = getUniqueZones(mockAssets, "Calgary");
    expect(calgaryZones).toEqual(["DOWNTOWN"]);
  });

  it("3. Calculates dynamic dataset pipeline statistics without hard-coding numbers", () => {
    const mockAssets = [
      adapterToNormalizedPipelineAsset({ id: "P1", risk_level: "Low", pressure_bar: 4.0, flow_rate_lps: 100, pipe_age: 10, risk_score: 10 }),
      adapterToNormalizedPipelineAsset({ id: "P2", risk_level: "Critical", pressure_bar: 2.0, flow_rate_lps: 300, pipe_age: 50, risk_score: 90 })
    ];

    const stats = getPipelineStats(mockAssets);
    expect(stats.total).toBe(2);
    expect(stats.normal).toBe(1);
    expect(stats.critical).toBe(1);
    expect(stats.avgPressure).toBe(3);
    expect(stats.avgFlow).toBe(200);
    expect(stats.avgAge).toBe(30);
    expect(stats.avgRisk).toBe(50);
  });

  it("4. Formats CSV downloads with headers, country, city, and quotation escaping", () => {
    const mockAssets = [
      adapterToNormalizedPipelineAsset({
        id: "CAN-CGY-001",
        pipe_id: "CAN-CGY-001",
        country: "Canada",
        city: "Calgary",
        location: "14th St & 8th Ave",
        zone: "DOWNTOWN"
      })
    ];

    const csvStr = convertToCSV(mockAssets);
    expect(csvStr).toContain('"country"');
    expect(csvStr).toContain('"city"');
    expect(csvStr).toContain('"Canada"');
    expect(csvStr).toContain('"Calgary"');
  });

  it("5. Synchronizes global role state across components via useDemoAuth", () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <DemoAuthProvider>{children}</DemoAuthProvider>
    );

    const { result } = renderHook(() => useDemoAuth(), { wrapper });

    expect(result.current.role).toBe("Public");

    act(() => {
      result.current.setRole("Technician");
    });

    expect(result.current.role).toBe("Technician");

    act(() => {
      result.current.setRole("Admin");
    });

    expect(result.current.role).toBe("Admin");
  });

  it("6. Gracefully handles empty and invalid dataset inputs in normalization", () => {
    const resultEmpty = normalizePipelineAssets([]);
    expect(resultEmpty.records.length).toBe(0);
    expect(resultEmpty.rejectedCount).toBe(0);

    const resultInvalid = normalizePipelineAssets("not-an-array");
    expect(resultInvalid.records.length).toBe(0);
    expect(resultInvalid.errors.length).toBe(1);
  });
});
