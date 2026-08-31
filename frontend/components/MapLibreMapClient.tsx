"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  AlertCircle,
  Compass,
  Globe,
  Layers,
  Maximize2,
  Minimize2,
  RefreshCw,
  RotateCcw,
  Zap,
  ZoomIn,
  ZoomOut
} from "lucide-react";
import type { PipelineAsset } from "@/lib/pipeline-data";
import PipelineMapClient from "@/components/PipelineMapClient";

interface MapLibreMapClientProps {
  pipes: PipelineAsset[];
  selectedPipe: PipelineAsset | null;
  onSelectPipe: (pipe: PipelineAsset) => void;
  countryFilter?: string;
  cityFilter?: string;
}

const CITY_COORDINATES: Record<string, [number, number]> = {
  Calgary: [-114.0719, 51.0447],
  Houston: [-95.3698, 29.7604],
  Birmingham: [-1.8904, 52.4862],
  Riyadh: [46.6753, 24.7136],
  Dubai: [55.2708, 25.2048],
  Karachi: [67.0011, 24.8607]
};

const COUNTRY_COORDINATES: Record<string, [number, number]> = {
  Canada: [-114.0719, 51.0447],
  USA: [-95.3698, 29.7604],
  "United Kingdom": [-1.8904, 52.4862],
  "Saudi Arabia": [46.6753, 24.7136],
  UAE: [55.2708, 25.2048],
  Pakistan: [67.0011, 24.8607]
};

function checkWebGLSupport(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

export default function MapLibreMapClient({
  pipes,
  selectedPipe,
  onSelectPipe,
  countryFilter,
  cityFilter
}: MapLibreMapClientProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const animRef = useRef<number | null>(null);

  const [webGlSupported] = useState<boolean>(() => checkWebGLSupport());
  const [projection3D, setProjection3D] = useState<boolean>(true);
  const [showHeatmap, setShowHeatmap] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [mapReady, setMapReady] = useState<boolean>(false);

  // If WebGL context is absent or fails, fallback automatically to Leaflet 2D Map
  if (!webGlSupported) {
    return <PipelineMapClient pipes={pipes} selectedPipe={selectedPipe} onSelectPipe={onSelectPipe} />;
  }

  // Convert Pipeline Assets to GeoJSON FeatureCollection
  const geojson = {
    type: "FeatureCollection" as const,
    features: pipes.map((p) => {
      const coords = p.geometry?.coordinates || [
        [p.longitude, p.latitude],
        [p.longitude + 0.004, p.latitude + 0.002]
      ];
      return {
        type: "Feature" as const,
        geometry: {
          type: "LineString" as const,
          coordinates: coords
        },
        properties: {
          id: p.pipe_id || p.id,
          pipe_id: p.pipe_id || p.id,
          location: p.location,
          zone: p.zone,
          city: p.city || "Calgary",
          country: p.country || "Canada",
          riskScore: p.risk_score || p.riskScore || 0,
          riskLevel: p.risk_level || p.riskLevel || "Low",
          pressureBar: p.pressure_bar || p.pressureBar || 4.0,
          flowLps: p.flow_rate_lps || p.flowRate || 200,
          material: p.material,
          status: p.operational_status || p.operationalStatus || "Active",
          startLng: coords[0][0],
          startLat: coords[0][1]
        }
      };
    })
  };

  const pointGeojson = {
    type: "FeatureCollection" as const,
    features: pipes.map((p) => ({
      type: "Feature" as const,
      geometry: {
        type: "Point" as const,
        coordinates: [p.longitude, p.latitude]
      },
      properties: {
        id: p.pipe_id || p.id,
        pipe_id: p.pipe_id || p.id,
        location: p.location,
        zone: p.zone,
        city: p.city || "Calgary",
        country: p.country || "Canada",
        riskScore: p.risk_score || p.riskScore || 0,
        riskLevel: p.risk_level || p.riskLevel || "Low",
        pressureBar: p.pressure_bar || p.pressureBar || 4.0,
        material: p.material
      }
    }))
  };

  // Initialize MapLibre GL
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    try {
      const map = new maplibregl.Map({
        container: containerRef.current,
        style:
          process.env.NEXT_PUBLIC_MAP_STYLE_URL ||
          "https://demotiles.maplibre.org/style.json",
        center: [15, 20],
        zoom: 1.8,
        pitch: 30,
        bearing: 0
      });

      mapRef.current = map;

      map.on("load", () => {
        setMapReady(true);

        // Set globe projection if supported
        try {
          // @ts-expect-error MapLibre GL Globe Projection support
          if (map.setProjection) {
            // @ts-expect-error MapLibre GL setProjection
            map.setProjection({ type: "globe" });
          }
        } catch {
          // Globe projection fallback
        }

        // Add Sources
        map.addSource("pipelines-line-src", {
          type: "geojson",
          data: geojson
        });

        map.addSource("pipelines-nodes-src", {
          type: "geojson",
          data: pointGeojson
        });

        // LineString Layer styled by Risk Level
        map.addLayer({
          id: "pipelines-lines-layer",
          type: "line",
          source: "pipelines-line-src",
          layout: {
            "line-join": "round",
            "line-cap": "round"
          },
          paint: {
            "line-color": [
              "match",
              ["get", "riskLevel"],
              "Critical",
              "#ef4444",
              "High",
              "#f97316",
              "Medium",
              "#f59e0b",
              "#10b981"
            ],
            "line-width": ["interpolate", ["linear"], ["zoom"], 2, 2, 10, 4, 15, 7],
            "line-opacity": 0.85
          }
        });

        // Clickable Sensor Nodes Layer
        map.addLayer({
          id: "pipelines-nodes-layer",
          type: "circle",
          source: "pipelines-nodes-src",
          paint: {
            "circle-radius": ["interpolate", ["linear"], ["zoom"], 2, 3, 10, 6, 15, 9],
            "circle-color": [
              "match",
              ["get", "riskLevel"],
              "Critical",
              "#ef4444",
              "High",
              "#f97316",
              "Medium",
              "#f59e0b",
              "#10b981"
            ],
            "circle-stroke-width": 2,
            "circle-stroke-color": "#ffffff"
          }
        });

        // Heatmap Layer
        map.addLayer({
          id: "pipelines-heatmap-layer",
          type: "heatmap",
          source: "pipelines-nodes-src",
          layout: {
            visibility: "none"
          },
          paint: {
            "heatmap-weight": ["interpolate", ["linear"], ["get", "riskScore"], 0, 0, 100, 1],
            "heatmap-intensity": ["interpolate", ["linear"], ["zoom"], 0, 1, 9, 3],
            "heatmap-color": [
              "interpolate",
              ["linear"],
              ["heatmap-density"],
              0,
              "rgba(0,0,0,0)",
              0.2,
              "#10b981",
              0.5,
              "#f59e0b",
              0.8,
              "#f97316",
              1,
              "#ef4444"
            ],
            "heatmap-radius": ["interpolate", ["linear"], ["zoom"], 0, 2, 9, 20],
            "heatmap-opacity": 0.75
          }
        });

        // Click Event on Sensor Nodes or Pipeline Lines
        const handleFeatureClick = (e: maplibregl.MapMouseEvent & { features?: maplibregl.MapGeoJSONFeature[] }) => {
          if (e.features && e.features.length > 0) {
            const featId = e.features[0].properties?.id || e.features[0].properties?.pipe_id;
            const match = pipes.find((p) => (p.pipe_id || p.id) === featId);
            if (match) {
              onSelectPipe(match);
            }
          }
        };

        map.on("click", "pipelines-nodes-layer", handleFeatureClick);
        map.on("click", "pipelines-lines-layer", handleFeatureClick);

        map.on("mouseenter", "pipelines-nodes-layer", () => {
          map.getCanvas().style.cursor = "pointer";
        });
        map.on("mouseleave", "pipelines-nodes-layer", () => {
          map.getCanvas().style.cursor = "";
        });
      });
    } catch (err) {
      setMapError(err instanceof Error ? err.message : "MapLibre GL failed to initialize.");
    }

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Update Data Sources when pipes change
  useEffect(() => {
    if (!mapRef.current || !mapReady) return;
    const map = mapRef.current;

    const lineSrc = map.getSource("pipelines-line-src") as maplibregl.GeoJSONSource;
    if (lineSrc) {
      lineSrc.setData(geojson);
    }

    const nodeSrc = map.getSource("pipelines-nodes-src") as maplibregl.GeoJSONSource;
    if (nodeSrc) {
      nodeSrc.setData(pointGeojson);
    }
  }, [pipes, mapReady]);

  // Fly to Country or City when filters change
  useEffect(() => {
    if (!mapRef.current || !mapReady) return;
    const map = mapRef.current;

    if (cityFilter && CITY_COORDINATES[cityFilter]) {
      const [lng, lat] = CITY_COORDINATES[cityFilter];
      map.flyTo({ center: [lng, lat], zoom: 11.5, pitch: 45, speed: 1.2 });
    } else if (countryFilter && COUNTRY_COORDINATES[countryFilter]) {
      const [lng, lat] = COUNTRY_COORDINATES[countryFilter];
      map.flyTo({ center: [lng, lat], zoom: 6, pitch: 30, speed: 1.2 });
    }
  }, [countryFilter, cityFilter, mapReady]);

  // Fly to Selected Pipe
  useEffect(() => {
    if (!mapRef.current || !mapReady || !selectedPipe) return;
    mapRef.current.flyTo({
      center: [selectedPipe.longitude, selectedPipe.latitude],
      zoom: 13,
      pitch: 45,
      speed: 1.2
    });
  }, [selectedPipe, mapReady]);

  // 2D/3D Projection Toggle
  const toggleProjection = () => {
    if (!mapRef.current) return;
    const map = mapRef.current;
    const new3D = !projection3D;
    setProjection3D(new3D);

    try {
      // @ts-expect-error MapLibre setProjection
      if (map.setProjection) {
        // @ts-expect-error MapLibre setProjection
        map.setProjection({ type: new3D ? "globe" : "mercator" });
      }
    } catch {
      // Fallback
    }

    map.easeTo({
      pitch: new3D ? 45 : 0,
      bearing: new3D ? 20 : 0,
      duration: 1000
    });
  };

  const toggleHeatmap = () => {
    if (!mapRef.current || !mapReady) return;
    const map = mapRef.current;
    const newHeatmap = !showHeatmap;
    setShowHeatmap(newHeatmap);
    map.setLayoutProperty(
      "pipelines-heatmap-layer",
      "visibility",
      newHeatmap ? "visible" : "none"
    );
  };

  const handleResetView = () => {
    if (!mapRef.current) return;
    mapRef.current.flyTo({
      center: [15, 20],
      zoom: 1.8,
      pitch: projection3D ? 30 : 0,
      bearing: 0
    });
  };

  const handleFitNetwork = () => {
    if (!mapRef.current || pipes.length === 0) return;
    const bounds = new maplibregl.LngLatBounds();
    pipes.forEach((p) => bounds.extend([p.longitude, p.latitude]));
    mapRef.current.fitBounds(bounds, { padding: 50, maxZoom: 14 });
  };

  const handleZoomIn = () => mapRef.current?.zoomIn();
  const handleZoomOut = () => mapRef.current?.zoomOut();

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  if (mapError) {
    return <PipelineMapClient pipes={pipes} selectedPipe={selectedPipe} onSelectPipe={onSelectPipe} />;
  }

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden rounded-2xl border border-slate-200 shadow-inner dark:border-slate-700 bg-slate-950"
    >
      <div className="h-full w-full min-h-[480px]" />

      {/* Floating Map Controls Toolbar */}
      <div className="absolute top-4 right-4 z-20 flex flex-col gap-2 rounded-xl bg-slate-900/90 p-1.5 backdrop-blur-md border border-cyan-500/20 shadow-xl">
        <button
          onClick={toggleProjection}
          className={`grid h-9 w-9 place-items-center rounded-lg text-xs font-bold transition ${
            projection3D ? "bg-cyan-500 text-slate-950 shadow" : "text-slate-300 hover:bg-white/10"
          }`}
          title={projection3D ? "Switch to 2D Flat View" : "Switch to 3D Globe View"}
          aria-label={projection3D ? "Switch to 2D Flat View" : "Switch to 3D Globe View"}
        >
          <Globe className="h-4 w-4" />
        </button>

        <button
          onClick={toggleHeatmap}
          className={`grid h-9 w-9 place-items-center rounded-lg text-xs font-bold transition ${
            showHeatmap ? "bg-amber-500 text-slate-950 shadow" : "text-slate-300 hover:bg-white/10"
          }`}
          title="Toggle Risk Heatmap Layer"
          aria-label="Toggle Risk Heatmap Layer"
        >
          <Zap className="h-4 w-4" />
        </button>

        <button
          onClick={handleFitNetwork}
          className="grid h-9 w-9 place-items-center rounded-lg text-slate-300 hover:bg-white/10"
          title="Fit Network Bounds"
          aria-label="Fit Network Bounds"
        >
          <Layers className="h-4 w-4" />
        </button>

        <button
          onClick={handleResetView}
          className="grid h-9 w-9 place-items-center rounded-lg text-slate-300 hover:bg-white/10"
          title="Reset World View"
          aria-label="Reset World View"
        >
          <RotateCcw className="h-4 w-4" />
        </button>

        <div className="my-1 h-px bg-slate-700/60" />

        <button
          onClick={handleZoomIn}
          className="grid h-9 w-9 place-items-center rounded-lg text-slate-300 hover:bg-white/10"
          title="Zoom In"
          aria-label="Zoom In"
        >
          <ZoomIn className="h-4 w-4" />
        </button>

        <button
          onClick={handleZoomOut}
          className="grid h-9 w-9 place-items-center rounded-lg text-slate-300 hover:bg-white/10"
          title="Zoom Out"
          aria-label="Zoom Out"
        >
          <ZoomOut className="h-4 w-4" />
        </button>

        <button
          onClick={toggleFullscreen}
          className="grid h-9 w-9 place-items-center rounded-lg text-slate-300 hover:bg-white/10"
          title="Toggle Fullscreen Map"
          aria-label="Toggle Fullscreen Map"
        >
          {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </button>
      </div>

      {/* Accessible Screen-Reader Marker List */}
      <div className="sr-only" aria-live="polite">
        <h4>Keyboard Accessible Pipeline Node List ({pipes.length} assets)</h4>
        <ul>
          {pipes.slice(0, 15).map((p) => (
            <li key={p.pipe_id || p.id}>
              <button
                onClick={() => onSelectPipe(p)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectPipe(p);
                  }
                }}
              >
                Pipeline {p.pipe_id || p.id}, {p.city || "Calgary"} - {p.risk_level || p.riskLevel} Risk, Pressure {(p.pressure_bar || p.pressureBar)?.toFixed(1)} bar
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
