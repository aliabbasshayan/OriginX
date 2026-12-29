export interface ModelContribution {
  id: string;
  name: string;
  weight: number;
  aiProbability: number;
  humanProbability: number;
  weightedContribution: number;
  description: string;
}

export interface TextStats {
  words: number;
  characters: number;
  sentences: number;
  paragraphs: number;
  avgWordsPerSentence: number;
}

export interface AnalysisResult {
  id: string;
  createdAt: string;
  classification: 'human' | 'ai';
  ensembleScore: number;
  aiProbability: number;
  humanProbability: number;
  confidence: number;
  threshold: number;
  marginFromThreshold: number;
  ensembleName: string;
  primaryMetric: string;
  summary: string;
  stats: TextStats;
  modelContributions: ModelContribution[];
  latencyMs: number;
  warnings: string[];
}

export interface ModelHealthInfo {
  id: string;
  name: string;
  weight: number;
  loaded: boolean;
  positiveClassIndex: number;
  classes: number[];
}

export interface HealthResponse {
  status: 'ok' | 'degraded';
  modelsLoaded: boolean;
  ensembleName: string;
  threshold: number;
  primaryMetric: string;
  selectionDataset: string;
  bgeSource: string;
  bgeMaxSeqLength: number;
  device: string;
  startupTimeSeconds: number;
  models: ModelHealthInfo[];
}

export type AnalysisStatus = 'idle' | 'loading' | 'success' | 'error';

export type BackendHealthStatus = 'checking' | 'online' | 'degraded' | 'offline';

export interface AnalysisError {
  message: string;
  field?: 'text' | 'network' | 'server';
  retryable?: boolean;
}
