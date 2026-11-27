export type AppRoute =
  | 'overview'
  | 'map'
  | 'markets'
  | 'ai-signals'
  | 'exposure'
  | 'scenarios'
  | 'transmission'
  | 'reports'
  | 'research'
  | 'methodology'
  | 'about';

export type DataClassification =
  | 'Observed Data'
  | 'Derived Indicator'
  | 'Historical Model Output'
  | 'Illustrative Scenario'
  | 'AI Model Output'
  | 'No Data';

export type MapLayerId = 'context' | 'corridors' | 'fx-exposure' | 'gpr-coverage';

export type MapCondition = 'focus' | 'adverse' | 'favorable' | 'neutral' | 'no-data';

export interface CountryIndicatorSnippet {
  label: string;
  value: string;
  unit: string;
  source: string;
  classification: DataClassification;
  direction?: 'adverse' | 'favorable' | 'neutral';
}

export interface GeographyProfile {
  /** ISO 3166-1 numeric 3-digit string matching world-atlas TopoJSON ids */
  numericId: string;
  iso3: string;
  name: string;
  region: string;
  coordinates: [number, number]; // [lon, lat]
  hasData: boolean;
  layerConditions: Record<MapLayerId, MapCondition>;
  marketContext: string;
  bangladeshExposureLink: string;
  availableCategories: string[];
  recommendedScenarioId: string;
  indicators: CountryIndicatorSnippet[];
  corridorLabel?: string;
}

export type MarketCategory =
  | 'All'
  | 'Oil & Energy'
  | 'Foreign Exchange'
  | 'Geopolitical Risk'
  | 'Inflation & Rates'
  | 'Trade Conditions';

export interface MarketDataPoint {
  date: string;
  value: number;
}

export interface MarketSeries {
  id: string;
  title: string;
  category: Exclude<MarketCategory, 'All'>;
  unit: string;
  frequency: string;
  latestValue: string;
  periodDelta: string;
  deltaOutcome: 'adverse' | 'favorable' | 'neutral';
  deltaExplanation: string;
  source: string;
  sourceUrl?: string;
  observationRange: string;
  observationDate?: string;
  lastUpdated?: string;
  liveStatus?: 'live-api' | 'verified-cache' | 'illustrative-fixture';
  alignmentNote?: string;
  classification: DataClassification;
  bangladeshRelevance: string;
  points: MarketDataPoint[];
}

export interface ExposureProfile {
  id: string;
  name: string;
  sector: string;
  description: string;
  importDependencePct: number;
  settlementCurrency: string;
  baseInvoiceUsd: number;
  baselineExchangeRateBdt: number;
  /** Monthly firm revenue in BDT for Margin Stress module */
  monthlyRevenueBdt: number;
  /** Baseline operating margin % before external shock */
  operatingMarginPct: number;
  /** Available monthly working capital / liquidity buffer in BDT */
  monthlyWorkingCapitalBdt: number;
  /** Undrawn short-term bank working-capital credit facility in BDT */
  undrawnCreditLineBdt: number;
  /** Monthly debt service (principal + interest) in BDT for DSCR module */
  monthlyDebtServiceBdt: number;
  /** Domestic short-term working capital financing interest rate (% p.a.) */
  financingRateAnnualPct: number;
  /** Typical LC margin deposit requirement (% of LC value) */
  lcMarginPct: number;
  linkedSignals: string[];
  assumptions: string[];
}

export interface ScenarioPresetItem {
  id: string;
  name: string;
  shortLabel: string;
  regionContext: string;
  description: string;
  invoiceShockPct: number;
  fxShockPct: number;
  freightDutyPct?: number;
  hedgeCoveragePct?: number;
  pricePassThroughPct?: number;
  triggerContext: string;
  implications: string[];
  classification: DataClassification;
}

export interface SavedScenarioRecord {
  id: string;
  name: string;
  createdAt: string;
  exposureId: string;
  exposureName: string;
  invoiceUsd: number;
  exchangeRateBdt: number;
  invoiceShockPct: number;
  fxShockPct: number;
  freightDutyPct: number;
  hedgeCoveragePct: number;
  pricePassThroughPct: number;
  /** Summary snapshot metrics for side-by-side comparison */
  baselineLocalCostBdt: number;
  stressedLocalCostBdt: number;
  additionalCostBdt: number;
  percentageChange: number;
  stressedOperatingMarginPct: number;
  marginChangeBps: number;
  liquidityGapBdt: number;
  stressedDscr: number;
  covenantStatus: string;
}

export interface TransmissionNode {
  id: string;
  step: number;
  title: string;
  subtitle: string;
  metricPreview: string;
  outcome: 'adverse' | 'neutral';
  mechanism: string;
  assumptions: string[];
  caveat: string;
}

export interface DataCatalogEntry {
  datasetName: string;
  publisher: string;
  sourceUrl: string;
  seriesId: string;
  geoCoverage: string;
  timeCoverage: string;
  frequency: string;
  unit: string;
  currency: string;
  updateSchedule: string;
  accessMethod: string;
  license: string;
  productUse: string;
  missingDataHandling: string;
  limitations: string;
  validationStatus: 'Live API Active' | 'Ready (Public Domain)' | 'Requires Licensing / API Validation';
}

export interface AlignedMonthlyObservation {
  /** YYYY-MM */
  period: string;
  /** Monthly average Brent Crude spot (USD/bbl) */
  brentUsd: number;
  /** Bangladesh monthly reference BDT per 1 USD */
  bdtPerUsd: number;
  /** Caldara-Iacoviello Global Geopolitical Risk Index (1985-2019 = 100) */
  gprIndex: number;
  /** Optional historical benchmark tag for backtest evaluation */
  knownEpisodeLabel?: string;
}

export type MarketRegime =
  | 'Normal Regime'
  | 'Elevated Volatility'
  | 'Single-Factor Stress'
  | 'Compound Shock Anomaly';

export interface AnomalyObservationResult {
  period: string;
  brentUsd: number;
  bdtPerUsd: number;
  gprIndex: number;
  oilMomPct: number;
  fxMomPct: number;
  gprMomPct: number;
  zOil: number;
  zFx: number;
  zGpr: number;
  /** Composite multivariate anomaly score (z-scale) */
  compositeScore: number;
  /** k-NN local isolation distance in standardized feature space */
  knnIsolationScore: number;
  /** Interpretable 0-100 anomaly intensity index */
  anomalyIntensity: number;
  isAnomaly: boolean;
  regime: MarketRegime;
  primaryDriver: 'Crude Oil' | 'BDT/USD FX' | 'Geopolitical Risk' | 'Multi-Factor';
  /** Percentage contribution of each observable indicator (sums to 100) */
  attribution: {
    oilPct: number;
    fxPct: number;
    gprPct: number;
  };
  explanation: string;
  knownEpisodeLabel?: string;
  suggestedInvoiceShockPct: number;
  suggestedFxShockPct: number;
}

export interface AnomalyModelEvaluation {
  rollingWindowMonths: number;
  zThreshold: number;
  totalEvaluatedMonths: number;
  flaggedMonthsCount: number;
  knownEpisodesCount: number;
  detectedEpisodesCount: number;
  episodeRecallPct: number;
  flagRatePct: number;
  methodologySummary: string;
  limitations: string[];
}

export interface AnomalyDetectionResponse {
  generatedAt: string;
  classification: 'AI Model Output';
  latestSignal: AnomalyObservationResult;
  flaggedEpisodes: AnomalyObservationResult[];
  timeline: AnomalyObservationResult[];
  evaluation: AnomalyModelEvaluation;
}
