import React, { useMemo, useRef, useState } from 'react';
import { geoNaturalEarth1, geoPath, geoInterpolate, type GeoPermissibleObjects } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldAtlas from 'world-atlas/countries-110m.json';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Crosshair,
  ArrowRight,
  Layers,
  MapPin,
} from 'lucide-react';
import {
  BANGLADESH_COORDS,
  GEOGRAPHY_PROFILES,
  REGION_SHORTCUTS,
  TRANSMISSION_ARCS,
} from '../data/geographies';
import { GeographyProfile, MapCondition, MapLayerId } from '../data/types';
import { DataSourceLabel, EmptyState } from './FinancialPrimitives';

interface CountryFeature {
  type: 'Feature';
  id?: string | number;
  properties: { name?: string };
  geometry: GeoJSON.Geometry;
}

const LAYER_OPTIONS: Array<{ id: MapLayerId; label: string; description: string }> = [
  {
    id: 'context',
    label: 'Global Context',
    description: 'Highlights key external economies connected to Bangladesh exposure scenarios.',
  },
  {
    id: 'corridors',
    label: 'Trade Corridors',
    description: 'Shows illustrative transmission pathways from Gulf energy, USD, and East Asia to Bangladesh.',
  },
  {
    id: 'fx-exposure',
    label: 'FX Exposure',
    description: 'Emphasizes USD settlement anchor and local BDT depreciation stress.',
  },
  {
    id: 'gpr-coverage',
    label: 'GPR Coverage',
    description: 'Distinguishes economies with published Caldara–Iacoviello coverage vs. No Data.',
  },
];

const MAP_WIDTH = 960;
const MAP_HEIGHT = 480;

function normalizeNumericId(rawId: string | number | undefined): string {
  if (rawId === undefined || rawId === null) return '';
  return String(rawId).padStart(3, '0');
}

function getConditionFill(condition: MapCondition, isHovered: boolean): string {
  if (condition === 'focus') return isHovered ? 'var(--accent-primary-hover)' : 'var(--accent-primary)';
  if (condition === 'adverse') return isHovered ? 'var(--map-adverse-hover)' : 'var(--map-adverse)';
  if (condition === 'favorable') return isHovered ? 'var(--map-favorable-hover)' : 'var(--map-favorable)';
  if (condition === 'neutral') return isHovered ? 'var(--map-land-hover)' : '#CFD4CE';
  return isHovered ? 'var(--map-land-hover)' : 'var(--map-land)';
}

interface WorldMapWorkspaceProps {
  selectedId: string;
  selectedUnmappedName?: string | null;
  onSelectCountry: (numericId: string, countryName?: string) => void;
  activeLayer: MapLayerId;
  onChangeLayer: (layer: MapLayerId) => void;
  onOpenScenario: (scenarioId: string) => void;
  onOpenMarkets: () => void;
  compact?: boolean;
}

export function WorldMapWorkspace({
  selectedId,
  selectedUnmappedName,
  onSelectCountry,
  activeLayer,
  onChangeLayer,
  onOpenScenario,
  onOpenMarkets,
  compact = false,
}: WorldMapWorkspaceProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [hoveredCountry, setHoveredCountry] = useState<{
    id: string;
    name: string;
    hasData: boolean;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  const projection = useMemo(
    () =>
      geoNaturalEarth1()
        .scale(172)
        .translate([MAP_WIDTH / 2, MAP_HEIGHT / 2 + 16]),
    []
  );

  const pathGenerator = useMemo(() => geoPath().projection(projection), [projection]);

  const countries = useMemo(() => {
    const topo = worldAtlas as unknown as Topology<{ countries: GeometryCollection<{ name?: string }> }>;
    const geo = feature(topo, topo.objects.countries);
    return (geo.features as unknown as CountryFeature[]).filter(
      (f) => normalizeNumericId(f.id) !== '010' // exclude Antarctica for cleaner analytical framing
    );
  }, []);

  const arcPaths = useMemo(() => {
    return TRANSMISSION_ARCS.map((arc) => {
      const origin = GEOGRAPHY_PROFILES[arc.fromNumericId];
      if (!origin) return null;
      const interp = geoInterpolate(origin.coordinates, BANGLADESH_COORDS);
      const pts: Array<[number, number]> = [];
      for (let i = 0; i <= 24; i++) {
        const p = projection(interp(i / 24));
        if (p) pts.push([p[0], p[1]]);
      }
      if (pts.length < 2) return null;
      const d = pts.map((pt, idx) => `${idx === 0 ? 'M' : 'L'}${pt[0].toFixed(1)},${pt[1].toFixed(1)}`).join(' ');
      return { ...arc, d, originPoint: pts[0], targetPoint: pts[pts.length - 1] };
    }).filter((x): x is NonNullable<typeof x> => x !== null);
  }, [projection]);

  const focusCoordinates = (coords: [number, number], targetZoom: number) => {
    const projected = projection(coords);
    if (!projected) return;
    const clampedZoom = Math.min(Math.max(targetZoom, 1), 6);
    const dx = (MAP_WIDTH / 2 - projected[0]) * clampedZoom;
    const dy = (MAP_HEIGHT / 2 - projected[1]) * clampedZoom;
    setZoom(clampedZoom);
    setPan({ x: dx, y: dy });
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleFocusBangladesh = () => {
    onSelectCountry('050', 'Bangladesh');
    focusCoordinates(BANGLADESH_COORDS, 3.6);
  };

  const handleZoomStep = (delta: number) => {
    setZoom((prev) => {
      const next = Math.min(Math.max(Number((prev + delta).toFixed(2)), 1), 6);
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if ((e.target as Element).closest('button')) return;
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPan({ x: dragStartRef.current.panX + dx, y: dragStartRef.current.panY + dy });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const selectedProfile: GeographyProfile | undefined = GEOGRAPHY_PROFILES[selectedId];
  const bdPoint = projection(BANGLADESH_COORDS);
  const activeLayerMeta = LAYER_OPTIONS.find((l) => l.id === activeLayer) ?? LAYER_OPTIONS[0];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
      {/* Main Geographic Canvas (~2/3 width on desktop) */}
      <div className="xl:col-span-8 bg-[var(--surface-primary)] border border-[var(--border-primary)] rounded-[10px] overflow-hidden flex flex-col">
        {/* Map Toolbar */}
        <div className="px-4 py-3 border-b border-[var(--border-soft)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Map Layers">
            <Layers className="w-4 h-4 text-[var(--text-muted)] mr-1 hidden sm:inline" aria-hidden="true" />
            {LAYER_OPTIONS.map((layer) => {
              const active = activeLayer === layer.id;
              return (
                <button
                  key={layer.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onChangeLayer(layer.id)}
                  className={`px-2.5 py-1.5 rounded-[6px] text-[12px] font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[var(--accent-primary)] text-[var(--text-inverse)]'
                      : 'bg-[var(--surface-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {layer.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleFocusBangladesh}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[6px] border border-[var(--border-primary)] bg-[var(--surface-primary)] text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition-colors whitespace-nowrap"
            >
              <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Focus Bangladesh</span>
            </button>
            <button
              type="button"
              onClick={() => handleZoomStep(0.6)}
              aria-label="Zoom in map"
              className="w-8 h-8 flex items-center justify-center rounded-[6px] border border-[var(--border-primary)] bg-[var(--surface-primary)] text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleZoomStep(-0.6)}
              aria-label="Zoom out map"
              className="w-8 h-8 flex items-center justify-center rounded-[6px] border border-[var(--border-primary)] bg-[var(--surface-primary)] text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleResetView}
              aria-label="Reset map view"
              className="w-8 h-8 flex items-center justify-center rounded-[6px] border border-[var(--border-primary)] bg-[var(--surface-primary)] text-[var(--text-primary)] hover:bg-[var(--surface-secondary)]"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Interactive SVG Geographic Viewport */}
        <div
          data-testid="world-risk-map"
          className={`relative bg-[var(--surface-map)] select-none overflow-hidden ${
            compact ? 'h-[360px] sm:h-[420px]' : 'h-[380px] sm:h-[480px] lg:h-[520px]'
          }`}
        >
          <svg
            viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
            className={`w-full h-full ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            role="img"
            aria-label="Interactive Natural Earth world financial risk map"
          >
            <g
              transform={`translate(${MAP_WIDTH / 2 + pan.x}, ${MAP_HEIGHT / 2 + pan.y}) scale(${zoom}) translate(${-MAP_WIDTH / 2}, ${-MAP_HEIGHT / 2})`}
              style={{ transition: isDragging ? 'none' : 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)' }}
            >
              {/* Subtle Latitude Reference Lines */}
              <line x1={0} y1={MAP_HEIGHT / 2 + 16} x2={MAP_WIDTH} y2={MAP_HEIGHT / 2 + 16} stroke="var(--border-primary)" strokeWidth={0.5 / zoom} strokeDasharray="3 4" />

              {/* Country Polygons from Local Natural Earth 110m TopoJSON */}
              {countries.map((c, idx) => {
                const nid = normalizeNumericId(c.id);
                const d = pathGenerator(c as unknown as GeoPermissibleObjects);
                if (!d) return null;
                const profile = GEOGRAPHY_PROFILES[nid];
                const condition: MapCondition = profile
                  ? profile.layerConditions[activeLayer]
                  : 'no-data';
                const isSelected = nid === selectedId;
                const isHovered = hoveredCountry?.id === nid;
                const fill = getConditionFill(condition, isHovered);
                const strokeColor = isSelected
                  ? 'var(--accent-primary)'
                  : condition === 'adverse'
                    ? 'var(--semantic-negative)'
                    : condition === 'favorable'
                      ? 'var(--semantic-positive)'
                      : 'var(--map-stroke)';

                return (
                  <path
                    key={`${nid}-${idx}`}
                    d={d}
                    fill={fill}
                    stroke={strokeColor}
                    strokeWidth={(isSelected ? 1.8 : condition === 'adverse' || condition === 'favorable' ? 0.9 : 0.65) / zoom}
                    onMouseEnter={() =>
                      setHoveredCountry({
                        id: nid,
                        name: profile?.name ?? c.properties?.name ?? 'Unknown Territory',
                        hasData: Boolean(profile),
                      })
                    }
                    onMouseLeave={() => setHoveredCountry(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectCountry(nid, profile?.name ?? c.properties?.name ?? 'Selected Territory');
                    }}
                    className="cursor-pointer transition-colors duration-150"
                  />
                );
              })}

              {/* Transmission Corridors to Bangladesh (Visible on Corridors & Global Context layers) */}
              {(activeLayer === 'corridors' || activeLayer === 'context') &&
                arcPaths.map((arc) => {
                  const strokeColor =
                    arc.condition === 'adverse'
                      ? 'var(--semantic-negative)'
                      : arc.condition === 'favorable'
                        ? 'var(--semantic-positive)'
                        : 'var(--series-neutral)';
                  const isActiveArc = selectedId === arc.fromNumericId || selectedId === '050';
                  return (
                    <g key={arc.id} className="pointer-events-none">
                      <path
                        d={arc.d}
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth={(isActiveArc ? 1.6 : 1.0) / zoom}
                        strokeOpacity={isActiveArc ? 0.85 : 0.4}
                        strokeDasharray={activeLayer === 'corridors' ? 'none' : '4 3'}
                      />
                      <circle
                        cx={arc.originPoint[0]}
                        cy={arc.originPoint[1]}
                        r={3.2 / zoom}
                        fill={strokeColor}
                      />
                    </g>
                  );
                })}

              {/* Bangladesh Anchor Marker & Label */}
              {bdPoint && (
                <g className="pointer-events-none">
                  <circle
                    cx={bdPoint[0]}
                    cy={bdPoint[1]}
                    r={6.5 / zoom}
                    fill="none"
                    stroke="var(--accent-primary)"
                    strokeWidth={1.2 / zoom}
                    strokeOpacity={0.55}
                  />
                  <circle
                    cx={bdPoint[0]}
                    cy={bdPoint[1]}
                    r={3 / zoom}
                    fill="var(--accent-primary)"
                  />
                  <text
                    x={bdPoint[0] + 8 / zoom}
                    y={bdPoint[1] + 4 / zoom}
                    fontSize={10.5 / zoom}
                    fontWeight={600}
                    fill="var(--text-primary)"
                  >
                    Bangladesh
                  </text>
                </g>
              )}
            </g>
          </svg>

          {/* Hover Readout */}
          {hoveredCountry && (
            <div className="pointer-events-none absolute top-3 left-3 bg-[var(--surface-primary)] border border-[var(--border-primary)] rounded-[8px] px-3 py-1.5 text-[12px] shadow-sm">
              <span className="font-semibold text-[var(--text-primary)]">{hoveredCountry.name}</span>
              <span className="mx-1.5 text-[var(--text-muted)]">·</span>
              <span className="text-[var(--text-secondary)]">
                {hoveredCountry.hasData ? 'Supported context available' : 'No Data (Illustrative scope)'}
              </span>
            </div>
          )}

          {/* Compact Map Legend (Bottom-Left) */}
          <div className="absolute bottom-3 left-3 bg-[var(--surface-primary)]/95 border border-[var(--border-primary)] rounded-[8px] px-3 py-2 text-[11px] text-[var(--text-secondary)] max-w-[calc(100%-24px)]">
            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-[2px] bg-[var(--accent-primary)] inline-block" aria-hidden="true" />
                <span>Bangladesh Focus</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-[2px] bg-[var(--map-adverse)] border border-[var(--semantic-negative)] inline-block" aria-hidden="true" />
                <span>Adverse Scenario</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-[2px] bg-[var(--map-favorable)] border border-[var(--semantic-positive)] inline-block" aria-hidden="true" />
                <span>Favorable Scenario</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-[2px] bg-[#CFD4CE] inline-block" aria-hidden="true" />
                <span>Neutral Context</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-[2px] bg-[var(--map-land)] border border-[var(--map-stroke)] inline-block" aria-hidden="true" />
                <span>No Data</span>
              </span>
            </div>
          </div>
        </div>

        {/* Region Quick-Jump Bar + Source Attribution */}
        <div className="px-4 py-3 border-t border-[var(--border-soft)] flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[12px] font-medium text-[var(--text-muted)] mr-1">Regions:</span>
            {REGION_SHORTCUTS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  onSelectCountry(r.countryNumericId);
                  if (r.id === 'global') {
                    handleResetView();
                  } else {
                    focusCoordinates(r.center, r.zoom);
                  }
                }}
                className="px-2.5 py-1 rounded-[6px] text-[12px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] border border-transparent hover:border-[var(--border-primary)] transition-colors whitespace-nowrap"
              >
                {r.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[12px] text-[var(--text-secondary)]">{activeLayerMeta.description}</p>
            <DataSourceLabel
              source="Natural Earth 110m (Local Bundled)"
              classification="Illustrative Scenario"
            />
          </div>
        </div>
      </div>

      {/* Right Context Panel (~1/3 width on desktop) */}
      <div className="xl:col-span-4 bg-[var(--surface-primary)] border border-[var(--border-primary)] rounded-[10px] p-5 flex flex-col justify-between gap-5">
        {selectedProfile ? (
          <>
            <div className="space-y-4">
              <div className="pb-3.5 border-b border-[var(--border-soft)]">
                <div className="flex items-center gap-2 text-[12px] text-[var(--text-muted)]">
                  <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{selectedProfile.region}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedProfile.iso3}</span>
                </div>
                <h3 className="mt-1 text-[22px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
                  {selectedProfile.name}
                </h3>
                <p className="mt-1.5 text-[13px] leading-[1.55] text-[var(--text-secondary)]">
                  {selectedProfile.marketContext}
                </p>
              </div>

              {/* Relevant Market Indicators */}
              <div>
                <p className="text-[11px] font-semibold tracking-[0.07em] uppercase text-[var(--text-muted)] mb-2">
                  Linked Indicator Context
                </p>
                <div className="divide-y divide-[var(--border-soft)] border border-[var(--border-soft)] rounded-[8px]">
                  {selectedProfile.indicators.map((ind) => (
                    <div key={ind.label} className="px-3 py-2.5 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium text-[var(--text-primary)]">{ind.label}</p>
                        <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                          {ind.source} · {ind.classification}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p
                          className={`text-[14px] font-semibold tabular-nums ${
                            ind.direction === 'adverse'
                              ? 'text-[var(--semantic-negative)]'
                              : ind.direction === 'favorable'
                                ? 'text-[var(--semantic-positive)]'
                                : 'text-[var(--text-primary)]'
                          }`}
                        >
                          {ind.value}
                        </p>
                        <p className="text-[11px] text-[var(--text-muted)]">{ind.unit}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bangladesh Exposure Linkage */}
              <div className="pt-1">
                <p className="text-[11px] font-semibold tracking-[0.07em] uppercase text-[var(--text-muted)] mb-1.5">
                  Bangladesh Financial Exposure Link
                </p>
                <p className="text-[13px] leading-[1.55] text-[var(--text-secondary)]">
                  {selectedProfile.bangladeshExposureLink}
                </p>
                <p className="mt-2 text-[12px] text-[var(--text-muted)]">
                  Categories: {selectedProfile.availableCategories.join(' · ')}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--border-soft)] flex flex-col gap-2">
              <button
                type="button"
                onClick={() => onOpenScenario(selectedProfile.recommendedScenarioId)}
                className="w-full inline-flex items-center justify-center gap-2 h-10 px-4 rounded-[8px] bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--text-inverse)] text-[13px] font-medium transition-colors"
              >
                <span>Open Related Scenario</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onOpenMarkets}
                className="w-full inline-flex items-center justify-center h-9 px-4 rounded-[8px] border border-[var(--border-primary)] bg-[var(--surface-primary)] hover:bg-[var(--surface-secondary)] text-[var(--text-primary)] text-[13px] font-medium transition-colors"
              >
                Explore Market Intelligence
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-col justify-between h-full gap-4">
            <EmptyState
              title={`${selectedUnmappedName ?? 'Selected Territory'} — No Data`}
              description="GeoFin Atlas displays coverage honestly and does not fabricate country-level risk scores. No financial transmission fixture is configured for this territory yet."
              action={
                <button
                  type="button"
                  onClick={handleFocusBangladesh}
                  className="inline-flex items-center gap-2 h-9 px-3.5 rounded-[8px] bg-[var(--accent-primary)] text-[var(--text-inverse)] text-[13px] font-medium hover:bg-[var(--accent-primary-hover)] transition-colors"
                >
                  <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Return to Bangladesh Focus</span>
                </button>
              }
            />
            <DataSourceLabel
              source="Natural Earth 110m"
              classification="No Data"
            />
          </div>
        )}
      </div>
    </div>
  );
}
