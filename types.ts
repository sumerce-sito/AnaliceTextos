
export interface RiskFragment {
  fragment: string;
  reason: string;
  type: 'cliche' | 'exact_match' | 'paraphrase' | 'structure';
  severity: 'high' | 'medium' | 'low';
}

export interface GroundingSource {
  title?: string;
  url: string;
}

export interface AnalysisResult {
  similarityScore: number; // 0 to 100
  originalityScore: number; // 0 to 100
  riskLevel: 'ALTO' | 'MEDIO' | 'BAJO';
  fragments: RiskFragment[];
  recommendations: string[];
  summary: string;
  groundingSources: GroundingSource[];
}

export interface RewriteResult {
  originalText: string;
  rewrittenText: string;
  changesNote: string;
}

export interface ComparisonResult {
  similarityPercentage: number;
  analysis: string;
  commonPhrases: string[];
}

export interface CitationResult {
  formattedCitation: string;
  sourceType: string; // website, book, journal, etc.
  style: string;
  metadata: {
    title?: string;
    author?: string;
    year?: string;
  }
}

export interface SummaryResult {
  executiveSummary: string;
  keyPoints: string[];
  conclusion: string;
  keywords: string[];
}

export interface ToneMetric {
  name: string;
  score: number; // 0-100
  description: string;
}

export interface ToneAnalysisResult {
  overallTone: string;
  summary: string;
  metrics: ToneMetric[];
  suggestions: string[];
}