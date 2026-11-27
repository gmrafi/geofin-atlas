import { GeographyProfile } from './types';

export const BANGLADESH_COORDS: [number, number] = [90.3563, 23.685];

export const GEOGRAPHY_PROFILES: Record<string, GeographyProfile> = {
  '050': {
    numericId: '050',
    iso3: 'BGD',
    name: 'Bangladesh',
    region: 'South Asia · Domestic Focus',
    coordinates: BANGLADESH_COORDS,
    hasData: true,
    layerConditions: {
      context: 'focus',
      corridors: 'focus',
      'fx-exposure': 'adverse',
      'gpr-coverage': 'neutral',
    },
    marketContext:
      'Net energy and industrial raw-material importer where USD settlement costs transmit directly into BDT working-capital requirements and letter-of-credit (LC) margins.',
    bangladeshExposureLink:
      'Primary analytical anchor. External energy, shipping, and USD liquidity shocks converge on local corporate BDT import settlement.',
    availableCategories: ['Foreign Exchange', 'Inflation & Rates', 'Imported Input Exposure'],
    recommendedScenarioId: 'combined-shock',
    indicators: [
      {
        label: 'Reference FX Rate (Baseline)',
        value: '120.00',
        unit: 'BDT / USD',
        source: 'Bangladesh Bank (Illustrative Baseline)',
        classification: 'Illustrative Scenario',
        direction: 'neutral',
      },
      {
        label: 'Stressed FX Rate (+5%)',
        value: '126.00',
        unit: 'BDT / USD',
        source: 'Scenario Laboratory Preset',
        classification: 'Illustrative Scenario',
        direction: 'adverse',
      },
      {
        label: 'Headline CPI Context',
        value: '9.4%',
        unit: 'YoY %',
        source: 'Bangladesh Bank / BBS Reference',
        classification: 'Historical Model Output',
        direction: 'adverse',
      },
    ],
  },
  '682': {
    numericId: '682',
    iso3: 'SAU',
    name: 'Saudi Arabia',
    region: 'Middle East · Gulf Energy',
    coordinates: [45.0792, 23.8859],
    hasData: true,
    corridorLabel: 'Gulf Energy Supply',
    layerConditions: {
      context: 'adverse',
      corridors: 'adverse',
      'fx-exposure': 'neutral',
      'gpr-coverage': 'adverse',
    },
    marketContext:
      'Major crude oil and petrochemical benchmark anchor in the Gulf region; regional geopolitical tensions elevate energy freight and refinery feedstock costs.',
    bangladeshExposureLink:
      'Direct crude and refined fuel supply link to Bangladesh; elevated benchmark crude raises USD import invoices and foreign-exchange outflow pressure.',
    availableCategories: ['Oil & Energy', 'Geopolitical Risk', 'Trade Conditions'],
    recommendedScenarioId: 'combined-shock',
    indicators: [
      {
        label: 'Brent Crude Reference',
        value: '84.20',
        unit: 'USD / bbl',
        source: 'U.S. EIA (Illustrative Historical)',
        classification: 'Illustrative Scenario',
        direction: 'neutral',
      },
      {
        label: 'Regional GPR Sensitivity',
        value: 'Elevated',
        unit: 'Index Regime',
        source: 'Caldara–Iacoviello GPR (Country Series)',
        classification: 'Historical Model Output',
        direction: 'adverse',
      },
    ],
  },
  '784': {
    numericId: '784',
    iso3: 'ARE',
    name: 'United Arab Emirates',
    region: 'Middle East · Gulf Energy & Trade Hub',
    coordinates: [53.8478, 23.4241],
    hasData: true,
    corridorLabel: 'Gulf Energy & Remittance Hub',
    layerConditions: {
      context: 'neutral',
      corridors: 'adverse',
      'fx-exposure': 'neutral',
      'gpr-coverage': 'neutral',
    },
    marketContext:
      'Key Middle East energy trading, maritime transshipment, and trade-finance corridor linked to South Asian petroleum and industrial imports.',
    bangladeshExposureLink:
      'Dual channel: refined energy/logistics pricing pressure on imports alongside major expatriate remittance inflows supporting Bangladesh FX liquidity.',
    availableCategories: ['Oil & Energy', 'Trade Conditions', 'Foreign Exchange'],
    recommendedScenarioId: 'combined-shock',
    indicators: [
      {
        label: 'Regional Freight Index',
        value: '118.4',
        unit: 'Base = 100',
        source: 'Illustrative Maritime Reference',
        classification: 'Illustrative Scenario',
        direction: 'adverse',
      },
      {
        label: 'GPR Coverage',
        value: 'Regional',
        unit: 'Global GPR Context',
        source: 'Caldara–Iacoviello GPR',
        classification: 'No Data',
        direction: 'neutral',
      },
    ],
  },
  '840': {
    numericId: '840',
    iso3: 'USA',
    name: 'United States',
    region: 'North America · USD Liquidity Anchor',
    coordinates: [-98.5795, 39.8283],
    hasData: true,
    corridorLabel: 'USD Funding & Rates',
    layerConditions: {
      context: 'adverse',
      corridors: 'adverse',
      'fx-exposure': 'adverse',
      'gpr-coverage': 'adverse',
    },
    marketContext:
      'Global USD invoicing and monetary-policy anchor. Tighter U.S. rates strengthen the dollar and increase trade-finance confirmation spreads across emerging markets.',
    bangladeshExposureLink:
      'Primary settlement currency for Bangladesh industrial LCs and raw-material invoices; USD appreciation raises BDT per USD conversion cost directly.',
    availableCategories: ['Foreign Exchange', 'Interest Rates', 'Geopolitical Risk'],
    recommendedScenarioId: 'fx-depreciation',
    indicators: [
      {
        label: 'USD Settlement Benchmark',
        value: '120 → 126',
        unit: 'BDT / USD (+5% Stress)',
        source: 'Scenario Fixture',
        classification: 'Illustrative Scenario',
        direction: 'adverse',
      },
      {
        label: 'Country GPR Coverage',
        value: 'Published',
        unit: 'Monthly Index',
        source: 'Caldara–Iacoviello GPR',
        classification: 'Observed Data',
        direction: 'neutral',
      },
    ],
  },
  '156': {
    numericId: '156',
    iso3: 'CHN',
    name: 'China',
    region: 'East Asia · Industrial Supply Chain',
    coordinates: [104.1954, 35.8617],
    hasData: true,
    corridorLabel: 'East Asia Industrial Inputs',
    layerConditions: {
      context: 'neutral',
      corridors: 'adverse',
      'fx-exposure': 'neutral',
      'gpr-coverage': 'neutral',
    },
    marketContext:
      'Largest supplier of industrial machinery, textile fabrics, yarn, chemicals, and electrical components to South Asian manufacturers.',
    bangladeshExposureLink:
      'Primary source of imported raw materials and capital machinery for Bangladesh manufacturing; supplier price or shipping disruptions lift USD invoice values.',
    availableCategories: ['Trade Conditions', 'Imported Input Exposure', 'Geopolitical Risk'],
    recommendedScenarioId: 'severe-spike',
    indicators: [
      {
        label: 'Input Invoice Sensitivity',
        value: '+10.0%',
        unit: 'Assumed USD Shock',
        source: 'Illustrative Supply Fixture',
        classification: 'Illustrative Scenario',
        direction: 'adverse',
      },
      {
        label: 'Country GPR Coverage',
        value: 'Published',
        unit: 'Monthly Index',
        source: 'Caldara–Iacoviello GPR',
        classification: 'Observed Data',
        direction: 'neutral',
      },
    ],
  },
  '356': {
    numericId: '356',
    iso3: 'IND',
    name: 'India',
    region: 'South Asia · Regional Trade Partner',
    coordinates: [78.9629, 20.5937],
    hasData: true,
    corridorLabel: 'Regional Commodity & Cotton',
    layerConditions: {
      context: 'neutral',
      corridors: 'neutral',
      'fx-exposure': 'neutral',
      'gpr-coverage': 'neutral',
    },
    marketContext:
      'Key neighboring trade partner supplying cotton, industrial intermediates, food grains, and power grid imports to Bangladesh.',
    bangladeshExposureLink:
      'Short-haul trade corridor where export restrictions or regional commodity inflation directly influence Bangladesh textile and agro-processing input costs.',
    availableCategories: ['Trade Conditions', 'Macroeconomic Indicators', 'Geopolitical Risk'],
    recommendedScenarioId: 'combined-shock',
    indicators: [
      {
        label: 'Country GPR Coverage',
        value: 'Published',
        unit: 'Monthly Index',
        source: 'Caldara–Iacoviello GPR',
        classification: 'Observed Data',
        direction: 'neutral',
      },
      {
        label: 'Macro Data Source',
        value: 'World Bank / IMF',
        unit: 'Annual / Quarterly',
        source: 'Planned Phase 7 Feed',
        classification: 'Illustrative Scenario',
        direction: 'neutral',
      },
    ],
  },
  '276': {
    numericId: '276',
    iso3: 'DEU',
    name: 'Germany',
    region: 'Europe · Export Demand & Machinery',
    coordinates: [10.4515, 51.1657],
    hasData: true,
    corridorLabel: 'European Export & Capital Goods',
    layerConditions: {
      context: 'favorable',
      corridors: 'favorable',
      'fx-exposure': 'favorable',
      'gpr-coverage': 'neutral',
    },
    marketContext:
      'Major European Union destination for Bangladesh apparel exports and supplier of precision industrial machinery.',
    bangladeshExposureLink:
      'Stabilizing European industrial demand and easing capital-goods costs create favorable relief conditions for Bangladesh export-oriented manufacturers.',
    availableCategories: ['Trade Conditions', 'Macroeconomic Indicators', 'Geopolitical Risk'],
    recommendedScenarioId: 'favorable-relief',
    indicators: [
      {
        label: 'Illustrative Relief Case',
        value: '-6.9%',
        unit: 'Local Cost Relief',
        source: 'Scenario Laboratory Fixture',
        classification: 'Illustrative Scenario',
        direction: 'favorable',
      },
      {
        label: 'Country GPR Coverage',
        value: 'Published',
        unit: 'Monthly Index',
        source: 'Caldara–Iacoviello GPR',
        classification: 'Observed Data',
        direction: 'neutral',
      },
    ],
  },
  '826': {
    numericId: '826',
    iso3: 'GBR',
    name: 'United Kingdom',
    region: 'Europe · Trade & Financial Center',
    coordinates: [-3.436, 55.3781],
    hasData: true,
    corridorLabel: 'UK Export & Trade Finance',
    layerConditions: {
      context: 'neutral',
      corridors: 'neutral',
      'fx-exposure': 'neutral',
      'gpr-coverage': 'neutral',
    },
    marketContext:
      'Major destination for Bangladesh manufactured exports and international trade-credit insurance hub.',
    bangladeshExposureLink:
      'Connects Bangladesh exporters to European buyer demand and global shipping insurance benchmarks.',
    availableCategories: ['Trade Conditions', 'Geopolitical Risk', 'Macroeconomic Indicators'],
    recommendedScenarioId: 'favorable-relief',
    indicators: [
      {
        label: 'Country GPR Coverage',
        value: 'Published',
        unit: 'Monthly Index',
        source: 'Caldara–Iacoviello GPR',
        classification: 'Observed Data',
        direction: 'neutral',
      },
    ],
  },
  '392': {
    numericId: '392',
    iso3: 'JPN',
    name: 'Japan',
    region: 'East Asia · Capital & Infrastructure',
    coordinates: [138.2529, 36.2048],
    hasData: true,
    corridorLabel: 'East Asia Capital Equipment',
    layerConditions: {
      context: 'favorable',
      corridors: 'favorable',
      'fx-exposure': 'favorable',
      'gpr-coverage': 'neutral',
    },
    marketContext:
      'Major infrastructure financing partner and high-precision industrial equipment supplier across Asia.',
    bangladeshExposureLink:
      'Supports long-term industrial equipment supply and diversified export demand; softer Yen financing costs can ease selected capital import bills.',
    availableCategories: ['Foreign Exchange', 'Trade Conditions', 'Geopolitical Risk'],
    recommendedScenarioId: 'favorable-relief',
    indicators: [
      {
        label: 'Country GPR Coverage',
        value: 'Published',
        unit: 'Monthly Index',
        source: 'Caldara–Iacoviello GPR',
        classification: 'Observed Data',
        direction: 'neutral',
      },
    ],
  },
  '643': {
    numericId: '643',
    iso3: 'RUS',
    name: 'Russia',
    region: 'Eurasia · Commodity & Geopolitical Shock Node',
    coordinates: [95.0, 61.5],
    hasData: true,
    corridorLabel: 'Energy & Fertilizer Volatility',
    layerConditions: {
      context: 'adverse',
      corridors: 'adverse',
      'fx-exposure': 'neutral',
      'gpr-coverage': 'adverse',
    },
    marketContext:
      'Global energy, fertilizer, and grain supply node whose geopolitical shocks transmit rapidly into global LNG, wheat, and freight prices.',
    bangladeshExposureLink:
      'Indirect global commodity price transmission into Bangladesh fertilizer, energy, and food-import bills settled in USD.',
    availableCategories: ['Geopolitical Risk', 'Oil & Energy', 'Trade Conditions'],
    recommendedScenarioId: 'severe-spike',
    indicators: [
      {
        label: 'Country GPR Coverage',
        value: 'Published',
        unit: 'Monthly Index',
        source: 'Caldara–Iacoviello GPR',
        classification: 'Observed Data',
        direction: 'adverse',
      },
    ],
  },
};

export interface SupportedRegionShortcut {
  id: string;
  label: string;
  countryNumericId: string;
  center: [number, number];
  zoom: number;
}

export const REGION_SHORTCUTS: SupportedRegionShortcut[] = [
  { id: 'global', label: 'World View', countryNumericId: '050', center: [20, 18], zoom: 1 },
  { id: 'bangladesh', label: 'Bangladesh Focus', countryNumericId: '050', center: [90.35, 23.68], zoom: 4.2 },
  { id: 'middle-east', label: 'Middle East (Gulf Energy)', countryNumericId: '682', center: [48, 24], zoom: 2.8 },
  { id: 'north-america', label: 'United States (USD)', countryNumericId: '840', center: [-95, 38], zoom: 2.3 },
  { id: 'east-asia', label: 'East Asia Trade', countryNumericId: '156', center: [110, 32], zoom: 2.4 },
  { id: 'europe', label: 'Europe', countryNumericId: '276', center: [10, 51], zoom: 3.1 },
];

export const TRANSMISSION_ARCS: Array<{
  id: string;
  fromNumericId: string;
  label: string;
  condition: 'adverse' | 'favorable' | 'neutral';
}> = [
  { id: 'arc-sau', fromNumericId: '682', label: 'Gulf Energy', condition: 'adverse' },
  { id: 'arc-usa', fromNumericId: '840', label: 'USD Liquidity', condition: 'adverse' },
  { id: 'arc-chn', fromNumericId: '156', label: 'East Asia Trade', condition: 'adverse' },
  { id: 'arc-deu', fromNumericId: '276', label: 'Europe Demand', condition: 'favorable' },
];
