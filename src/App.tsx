import { useState } from 'react';
import { WorldMapWorkspace } from './components/WorldMap';
import { MapLayerId } from './data/types';
import { GEOGRAPHY_PROFILES } from './data/geographies';
import {
  Globe2,
  TrendingDown,
  TrendingUp,
  AlertTriangle,
  ShieldAlert,
  Sliders,
  FileSpreadsheet,
  Compass,
  CheckCircle2,
} from 'lucide-react';

interface TradeHub {
  id: string;
  name: string;
  category: string;
  tradeRole: string;
  exposureBdt: string;
  shockSensitivity: string;
  x: number;
  y: number;
}

const TRADE_HUBS: TradeHub[] = [
  {
    id: 'bgd',
    name: 'Bangladesh (Anchor)',
    category: 'Domestic Anchor',
    tradeRole: 'Primary import settlement & manufacturing hub',
    exposureBdt: 'BDT 12,000,000 baseline exposure',
    shockSensitivity: 'Sensitive to BDT/USD depreciation and imported energy tariffs',
    x: 695,
    y: 228,
  },
  {
    id: 'sau',
    name: 'Saudi Arabia / Middle East',
    category: 'Energy Corridor',
    tradeRole: 'Crude oil, fuel oil and petrochemical feedstock',
    exposureBdt: 'Global benchmark Brent ~$82.40/bbl',
    shockSensitivity: 'Direct landed cost freight & industrial utility pass-through',
    x: 575,
    y: 225,
  },
  {
    id: 'chn',
    name: 'China',
    category: 'Industrial Supply Chain',
    tradeRole: 'Synthetic fabric, dyes, capital machinery & electronics',
    exposureBdt: '32% of total capital inputs imported',
    shockSensitivity: 'Vulnerable to container freight surges & export price index shifts',
    x: 750,
    y: 195,
  },
  {
    id: 'ind',
    name: 'India',
    category: 'Regional Overland Trade',
    tradeRole: 'Raw cotton, yarn, food staples and overland cross-border supply',
    exposureBdt: 'Key regional bilateral trading partner',
    shockSensitivity: 'Responsive to INR/BDT non-deliverable forwards & land port tariffs',
    x: 665,
    y: 232,
  },
  {
    id: 'sgp',
    name: 'Singapore',
    category: 'Maritime Transshipment',
    tradeRole: 'Regional feeder vessels, bunker fuel, and LC trade financing hub',
    exposureBdt: 'Major maritime gateway for Chittagong & Mongla ports',
    shockSensitivity: 'Sensitive to port congestion delays and demurrage escalation',
    x: 735,
    y: 285,
  },
  {
    id: 'usa',
    name: 'United States',
    category: 'Monetary Benchmark',
    tradeRole: 'Primary invoicing currency anchor (USD) & premier export market',
    exposureBdt: 'USD Invoicing standard for 88%+ commercial imports',
    shockSensitivity: 'Federal Reserve rate trajectory drives SOFR benchmark & credit margins',
    x: 230,
    y: 175,
  },
];

interface ScenarioPreset {
  id: string;
  name: string;
  invoiceUsd: number;
  exchangeRateBdt: number;
  invoiceShockPct: number;
  fxShockPct: number;
  description: string;
}

const PRESETS: ScenarioPreset[] = [
  {
    id: 'q4-unhedged',
    name: 'Official Q4 Unhedged Stress',
    invoiceUsd: 100000,
    exchangeRateBdt: 120,
    invoiceShockPct: 10,
    fxShockPct: 5,
    description: 'Baseline scenario featured in the GeoFin Atlas architectural brief. Simulates a simultaneous +10% raw material invoice surge and a +5% BDT devaluation.',
  },
  {
    id: 'energy-surge',
    name: 'Energy & Maritime Disruption',
    invoiceUsd: 100000,
    exchangeRateBdt: 120,
    invoiceShockPct: 15,
    fxShockPct: 8,
    description: 'Stressed scenario capturing elevated fuel shipping surcharges compounded by accelerated foreign-currency settlement rationing.',
  },
  {
    id: 'mild-devaluation',
    name: 'Moderate Currency Adjustment',
    invoiceUsd: 100000,
    exchangeRateBdt: 120,
    invoiceShockPct: 4,
    fxShockPct: 3,
    description: 'Gradual monetary transmission scenario reflecting controlled crawling-peg corridor adjustment with moderate cost inflation.',
  },
];

export default function App() {
  const [selectedHub, setSelectedHub] = useState<TradeHub>(TRADE_HUBS[0]);
  const [activePreset, setActivePreset] = useState<ScenarioPreset>(PRESETS[0]);
  const [activeTab, setActiveTab] = useState<'overview' | 'map' | 'scenarios' | 'team'>('overview');
  const [selectedGeoId, setSelectedGeoId] = useState<string>('050');
  const [activeLayer, setActiveLayer] = useState<MapLayerId>('context');

  const baselineCostBdt = activePreset.invoiceUsd * activePreset.exchangeRateBdt;
  const stressedUsd = activePreset.invoiceUsd * (1 + activePreset.invoiceShockPct / 100);
  const stressedFx = activePreset.exchangeRateBdt * (1 + activePreset.fxShockPct / 100);
  const stressedCostBdt = stressedUsd * stressedFx;
  const additionalCostBdt = stressedCostBdt - baselineCostBdt;
  const percentageIncrease = ((stressedCostBdt - baselineCostBdt) / baselineCostBdt) * 100;

  const baselineMarginPct = 14.5;
  const marginCompressionBps = Math.round(percentageIncrease * 40);
  const stressedMarginPct = Math.max(2.1, baselineMarginPct - marginCompressionBps / 100);
  const stressedDscr = (1.62 - (percentageIncrease / 100) * 3.8).toFixed(2);

  return (
    <div className="min-h-screen bg-[#F6F6F3] text-[#262B30] flex flex-col font-sans selection:bg-[#262B30] selection:text-white">
      {/* Main Header */}
      <header className="bg-[#FFFFFF] border-b border-[#E0E1DC] sticky top-0 z-30 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#262B30] flex items-center justify-center text-white shadow-sm">
              <Globe2 className="w-5 h-5 text-[#F0F1EF]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-[#262B30]">GeoFin Atlas</h1>
                <span className="text-[11px] font-semibold uppercase px-2 py-0.5 rounded bg-[#F2F3F0] text-[#6B7070] border border-[#E0E1DC]">
                  v0.1 Static Mockup
                </span>
              </div>
              <p className="text-xs text-[#6B7070]">From Global Shocks to Local Financial Decisions</p>
            </div>
          </div>

          <nav className="flex items-center gap-1 bg-[#F2F3F0] p-1 rounded-lg border border-[#E0E1DC] text-xs font-medium">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                activeTab === 'overview'
                  ? 'bg-[#262B30] text-white shadow-sm'
                  : 'text-[#6B7070] hover:text-[#262B30]'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('map')}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                activeTab === 'map'
                  ? 'bg-[#262B30] text-white shadow-sm'
                  : 'text-[#6B7070] hover:text-[#262B30]'
              }`}
            >
              Risk Map
            </button>
            <button
              onClick={() => setActiveTab('scenarios')}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                activeTab === 'scenarios'
                  ? 'bg-[#262B30] text-white shadow-sm'
                  : 'text-[#6B7070] hover:text-[#262B30]'
              }`}
            >
              Scenario Lab
            </button>
            <button
              onClick={() => setActiveTab('team')}
              className={`px-3 py-1.5 rounded-md transition-colors ${
                activeTab === 'team'
                  ? 'bg-[#262B30] text-white shadow-sm'
                  : 'text-[#6B7070] hover:text-[#262B30]'
              }`}
            >
              Team & Governance
            </button>
          </nav>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex-1 w-full space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E0E1DC] pb-4">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#858A85]">
              Global Financial Intelligence · Bangladesh Exposure
            </div>
            <h2 className="text-2xl font-bold text-[#262B30] mt-0.5">
              Light Financial Intelligence Workspace
            </h2>
            <p className="text-sm text-[#6B7070]">
              Connecting international macro, commodity, and FX transmission shocks to local corporate solvency.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-1 rounded-full bg-[#FFFFFF] border border-[#E0E1DC] text-[#6B7070] flex items-center gap-1.5 shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#A47739]"></span>
              Illustrative Demo Baseline
            </span>
            <button
              onClick={() => {
                setSelectedHub(TRADE_HUBS[0]);
                setActiveTab('map');
              }}
              className="text-xs bg-[#FFFFFF] hover:bg-[#F2F3F0] text-[#262B30] border border-[#E0E1DC] font-medium px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-colors"
            >
              <Compass className="w-3.5 h-3.5" /> Focus on Bangladesh
            </button>
          </div>
        </div>

        {/* 3 KPI Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-[#FFFFFF] rounded-xl p-5 border border-[#E0E1DC] shadow-xs">
            <div className="flex items-center justify-between text-xs text-[#858A85] mb-2">
              <span className="font-semibold uppercase tracking-wider text-[11px]">Imported Landed Cost</span>
              <span className="flex items-center gap-1 text-[#B4484F] font-medium bg-[#B4484F]/10 px-2 py-0.5 rounded">
                <TrendingUp className="w-3.5 h-3.5" /> Adverse Shock
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight text-[#262B30] tabular-nums">
                BDT {(stressedCostBdt / 1000000).toFixed(2)}M
              </span>
              <span className="text-sm text-[#6B7070] line-through tabular-nums">
                BDT {(baselineCostBdt / 1000000).toFixed(2)}M
              </span>
            </div>
            <div className="mt-3 pt-3 border-t border-[#EAEBE7] flex items-center justify-between text-xs">
              <span className="text-[#6B7070]">Net Additional Cash Need:</span>
              <span className="font-semibold text-[#B4484F] tabular-nums">
                +BDT {(additionalCostBdt / 1000000).toFixed(2)}M (+{percentageIncrease.toFixed(1)}%)
              </span>
            </div>
          </div>

          <div className="bg-[#FFFFFF] rounded-xl p-5 border border-[#E0E1DC] shadow-xs">
            <div className="flex items-center justify-between text-xs text-[#858A85] mb-2">
              <span className="font-semibold uppercase tracking-wider text-[11px]">Exchange-Rate Stress</span>
              <span className="flex items-center gap-1 text-[#A47739] font-medium bg-[#A47739]/10 px-2 py-0.5 rounded">
                <AlertTriangle className="w-3.5 h-3.5" /> Devaluation Risk
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight text-[#262B30] tabular-nums">
                {stressedFx.toFixed(2)}
              </span>
              <span className="text-xs text-[#6B7070]">BDT per 1 USD</span>
            </div>
            <div className="mt-3 pt-3 border-t border-[#EAEBE7] flex items-center justify-between text-xs">
              <span className="text-[#6B7070]">Cumulative Devaluation:</span>
              <span className="font-semibold text-[#A47739] tabular-nums">
                +{activePreset.fxShockPct.toFixed(1)}% (+{(stressedFx - activePreset.exchangeRateBdt).toFixed(2)} BDT)
              </span>
            </div>
          </div>

          <div className="bg-[#FFFFFF] rounded-xl p-5 border border-[#E0E1DC] shadow-xs">
            <div className="flex items-center justify-between text-xs text-[#858A85] mb-2">
              <span className="font-semibold uppercase tracking-wider text-[11px]">Operating Margin & DSCR</span>
              <span className="flex items-center gap-1 text-[#B4484F] font-medium bg-[#B4484F]/10 px-2 py-0.5 rounded">
                <TrendingDown className="w-3.5 h-3.5" /> Margin Squeeze
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight text-[#262B30] tabular-nums">
                {stressedMarginPct.toFixed(1)}%
              </span>
              <span className="text-sm text-[#6B7070]">Stressed Margin</span>
            </div>
            <div className="mt-3 pt-3 border-t border-[#EAEBE7] flex items-center justify-between text-xs">
              <span className="text-[#6B7070]">Debt Service Coverage:</span>
              <span className="font-semibold text-[#B4484F] tabular-nums">
                {stressedDscr}x (Covenant Pressure)
              </span>
            </div>
          </div>
        </section>

        {/* World Risk Map — Real Geographic Intelligence */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#858A85]">
                Geospatial Intelligence · D3 Natural Earth Projection
              </div>
              <h3 className="text-xl font-bold text-[#262B30]">Global Risk Map & Trade Corridors</h3>
              <p className="text-xs text-[#6B7070]">
                Interactive Natural Earth geographic visualization bundled with real TopoJSON country boundaries.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSelectedGeoId('050')}
                className="text-xs bg-[#FFFFFF] hover:bg-[#F2F3F0] text-[#262B30] border border-[#E0E1DC] font-medium px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-colors shadow-2xs"
              >
                <Compass className="w-3.5 h-3.5" /> Center on Bangladesh
              </button>
            </div>
          </div>

          <WorldMapWorkspace
            selectedId={selectedGeoId}
            onSelectCountry={(id) => setSelectedGeoId(id)}
            activeLayer={activeLayer}
            onChangeLayer={setActiveLayer}
            onOpenScenario={() => setActiveTab('scenarios')}
            onOpenMarkets={() => setActiveTab('scenarios')}
          />
        </section>

        {/* Scenario Laboratory */}
        <section className="bg-[#FFFFFF] rounded-xl border border-[#E0E1DC] p-6 shadow-xs space-y-6">
          <div className="border-b border-[#E0E1DC] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#858A85]">
                Signature Scenario Modeling (Pitch Deck Standard)
              </div>
              <h3 className="text-lg font-bold text-[#262B30]">Scenario Laboratory</h3>
              <p className="text-xs text-[#6B7070]">
                Predefined scenario fixtures demonstrating combined USD invoice and FX devaluation compounding.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setActivePreset(p)}
                  className={`text-xs px-3 py-1.5 rounded-md font-medium transition-all ${
                    activePreset.id === p.id
                      ? 'bg-[#262B30] text-white shadow-xs'
                      : 'bg-[#F2F3F0] text-[#6B7070] hover:text-[#262B30] hover:bg-[#EAEBE7]'
                  }`}
                >
                  {p.name.split(' ')[0]} {p.name.split(' ')[1]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-4 text-xs">
              <div className="font-semibold uppercase tracking-wider text-[11px] text-[#262B30] flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-[#6B7070]" /> Area A: Stress Assumptions
              </div>
              <div className="p-4 rounded-lg bg-[#F2F3F0] border border-[#E0E1DC] space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[#6B7070]">Exposure Baseline:</span>
                  <span className="font-bold text-[#262B30]">USD ${activePreset.invoiceUsd.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#6B7070]">Baseline FX Anchor:</span>
                  <span className="font-bold text-[#262B30]">BDT {activePreset.exchangeRateBdt.toFixed(2)} / USD</span>
                </div>
                <div className="flex justify-between items-center text-[#B4484F] font-semibold">
                  <span>Invoice Price Shock:</span>
                  <span>+{activePreset.invoiceShockPct}%</span>
                </div>
                <div className="flex justify-between items-center text-[#A47739] font-semibold">
                  <span>Currency Devaluation:</span>
                  <span>+{activePreset.fxShockPct}%</span>
                </div>
              </div>
              <p className="text-[11px] text-[#6B7070] leading-relaxed">{activePreset.description}</p>
            </div>

            <div className="space-y-4 text-xs">
              <div className="font-semibold uppercase tracking-wider text-[11px] text-[#262B30] flex items-center gap-1.5">
                <FileSpreadsheet className="w-3.5 h-3.5 text-[#6B7070]" /> Area B: Landed Cost Comparison
              </div>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[#6B7070]">Baseline Landed Outlay:</span>
                    <span className="font-bold text-[#262B30] tabular-nums">BDT {baselineCostBdt.toLocaleString()}</span>
                  </div>
                  <div className="w-full bg-[#EAEBE7] rounded-full h-3">
                    <div className="bg-[#899198] h-3 rounded-full" style={{ width: '86%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[#B4484F] font-semibold">Stressed Landed Cost:</span>
                    <span className="font-bold text-[#B4484F] tabular-nums">BDT {stressedCostBdt.toLocaleString()}</span>
                  </div>
                  <div className="w-full bg-[#EAEBE7] rounded-full h-3">
                    <div className="bg-[#B4484F] h-3 rounded-full" style={{ width: '100%' }}></div>
                  </div>
                </div>
              </div>
              <div className="p-3 bg-[#F7F7F4] rounded-lg border border-[#E0E1DC] text-[11px] space-y-1.5 text-[#6B7070]">
                <div className="font-semibold text-[#262B30]">Compounding Multiplier Effect:</div>
                <div>• Volume Surge: +BDT {(activePreset.invoiceUsd * (activePreset.invoiceShockPct / 100) * activePreset.exchangeRateBdt).toLocaleString()}</div>
                <div>• FX Depreciation: +BDT {(stressedUsd * (activePreset.exchangeRateBdt * (activePreset.fxShockPct / 100))).toLocaleString()}</div>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div className="font-semibold uppercase tracking-wider text-[11px] text-[#262B30] flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-[#6B7070]" /> Area C: Solvency Impact
              </div>
              <div className="p-4 rounded-lg bg-[#FFFFFF] border border-[#E0E1DC] space-y-3 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#6B7070]">Landed Cost Delta:</span>
                  <span className="font-bold text-[#B4484F] text-base tabular-nums">+BDT {additionalCostBdt.toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#6B7070]">Percentage Increase:</span>
                  <span className="font-bold text-[#B4484F] text-base tabular-nums">+{percentageIncrease.toFixed(1)}%</span>
                </div>
                <div className="pt-2 border-t border-[#EAEBE7] flex items-center justify-between">
                  <span className="text-[#6B7070]">Financial Status:</span>
                  <span className="font-semibold text-[#B4484F] bg-[#B4484F]/10 px-2 py-0.5 rounded text-[11px]">Adverse Shock</span>
                </div>
              </div>
              <div className="p-3 bg-[#F2F3F0] rounded-lg border border-[#E0E1DC] text-[11px] text-[#6B7070]">
                <strong>Governance Rule:</strong> A {percentageIncrease.toFixed(1)}% cost increase represents an adverse financial outcome. Rendered in semantic red (#B4484F).
              </div>
            </div>
          </div>
        </section>

        {/* Team Introduction & Governance */}
        <section id="team" className="bg-[#FFFFFF] rounded-xl border border-[#E0E1DC] p-6 shadow-xs space-y-6">
          <div className="border-b border-[#E0E1DC] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#858A85]">Project Governance & Stewardship</div>
              <h3 className="text-xl font-bold text-[#262B30]">Built by Team GeoFin Atlas</h3>
              <p className="text-xs text-[#6B7070]">Multidisciplinary team bridging quantitative corporate finance and AI/CSE systems engineering.</p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="px-2.5 py-1 rounded bg-[#F2F3F0] border border-[#E0E1DC] font-semibold text-[#262B30]">Open Source (MIT)</span>
              <span className="px-2.5 py-1 rounded bg-[#262B30] text-white font-semibold">Fintech Track</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 rounded-xl bg-[#F6F6F3] border border-[#E0E1DC] space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#858A85]">Team Leader</span>
                  <h4 className="text-base font-bold text-[#262B30]">Md Golam Mubasshir Rafi</h4>
                  <p className="text-xs text-[#6B7070]">Finance & System Architecture</p>
                </div>
                <div className="w-9 h-9 rounded-full bg-[#262B30] text-white flex items-center justify-center font-bold text-xs">MR</div>
              </div>
              <div className="text-xs text-[#6B7070] space-y-1.5 pt-2 border-t border-[#E0E1DC]">
                <p><strong className="text-[#262B30]">Institution:</strong> Army Institute of Business Administration (AIBA), Sylhet</p>
                <p><strong className="text-[#262B30]">Affiliation:</strong> Bangladesh University of Professionals (BUP)</p>
                <p><strong className="text-[#262B30]">Major:</strong> Finance</p>
                <p className="pt-1 text-[11px] text-[#858A85] leading-relaxed">Responsible for product vision, quantitative risk architecture, scenario engineering methodology, financial test design, and institutional strategy.</p>
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#F6F6F3] border border-[#E0E1DC] space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#858A85]">Technical Lead</span>
                  <h4 className="text-base font-bold text-[#262B30]">Afshara Tasneem Zoa</h4>
                  <p className="text-xs text-[#6B7070]">CSE & AI Engineering</p>
                </div>
                <div className="w-9 h-9 rounded-full bg-[#262B30] text-white flex items-center justify-center font-bold text-xs">AZ</div>
              </div>
              <div className="text-xs text-[#6B7070] space-y-1.5 pt-2 border-t border-[#E0E1DC]">
                <p><strong className="text-[#262B30]">Institution:</strong> BRAC University</p>
                <p><strong className="text-[#262B30]">Department:</strong> Computer Science and Engineering</p>
                <p><strong className="text-[#262B30]">Focus:</strong> AI Architecture & Geospatial Systems</p>
                <p className="pt-1 text-[11px] text-[#858A85] leading-relaxed">Responsible for software engineering, geospatial vector integration, machine learning pipelines, data reliability, and systems verification.</p>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-[#FFFFFF] border border-[#E0E1DC] text-xs space-y-2">
            <div className="flex items-center gap-2 font-semibold text-[#262B30]">
              <CheckCircle2 className="w-4 h-4 text-[#327C59]" /> UN SDG 8.10 Alignment & Open-Source Ethos
            </div>
            <p className="text-[#6B7070] leading-relaxed">
              GeoFin Atlas advances Target 8.10 by strengthening domestic financial institutions and equipping import-dependent emerging market enterprises with institutional-grade risk forecasting tools. Licensed openly under the MIT License.
            </p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#FFFFFF] border-t border-[#E0E1DC] py-6 px-6 text-xs text-[#858A85]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-[#262B30] font-semibold">
            <Globe2 className="w-4 h-4" /> GeoFin Atlas · Open-Source Financial Intelligence
          </div>
          <div>Built with rigor by Team GeoFin Atlas · Open Source (MIT)</div>
          <div className="text-[11px] text-[#858A85]">Global Financial Risk Intelligence & Scenario Engineering</div>
        </div>
      </footer>
    </div>
  );
}
