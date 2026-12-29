import type { AnalysisResult, HealthResponse } from '@/types/analysis';

const RAW_API_BASE = (import.meta.env.VITE_API_BASE_URL ?? '').trim();
export const API_BASE_URL = RAW_API_BASE.replace(/\/+$/, '');

export const MIN_ANALYSIS_WORDS = 20;
export const MIN_ANALYSIS_CHARS = 10;
export const MAX_ANALYSIS_CHARS = 100_000;
const REQUEST_TIMEOUT_MS = 60_000;
const HEALTH_TIMEOUT_MS = 5_000;

export class AnalysisRequestError extends Error {
  field: 'text' | 'network' | 'server';
  retryable: boolean;

  constructor(
    message: string,
    field: 'text' | 'network' | 'server' = 'network',
    retryable = true
  ) {
    super(message);
    this.name = 'AnalysisRequestError';
    this.field = field;
    this.retryable = retryable;
  }
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

export function validateInput(text: string): string | null {
  const trimmed = text.trim();
  if (!trimmed) return 'Paste or type some text before running an analysis.';
  if (trimmed.length < MIN_ANALYSIS_CHARS)
    return `Text is too short — please enter at least ${MIN_ANALYSIS_CHARS} characters.`;
  if (countWords(trimmed) < MIN_ANALYSIS_WORDS)
    return `Text is too short — at least ${MIN_ANALYSIS_WORDS} words are needed for a reliable analysis.`;
  if (trimmed.length > MAX_ANALYSIS_CHARS)
    return `Text exceeds the maximum length of ${MAX_ANALYSIS_CHARS.toLocaleString()} characters.`;
  return null;
}

function buildUrl(path: string): string {
  return `${API_BASE_URL}${path}`;
}

async function parseErrorDetail(res: Response): Promise<string> {
  try {
    const data = (await res.json()) as { detail?: unknown };
    if (typeof data?.detail === 'string' && data.detail.trim()) {
      return data.detail;
    }
  } catch {
    // Fallback to HTTP status text below
  }
  return res.statusText || `Request failed with status ${res.status}`;
}

function isValidProbability(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1;
}

function assertValidAnalysisResult(data: unknown): AnalysisResult {
  if (!data || typeof data !== 'object') {
    throw new AnalysisRequestError('Backend returned an empty or invalid response.', 'server', true);
  }
  const result = data as AnalysisResult;
  if (
    (result.classification !== 'ai' && result.classification !== 'human') ||
    !isValidProbability(result.aiProbability) ||
    !isValidProbability(result.humanProbability) ||
    !isValidProbability(result.ensembleScore) ||
    !isValidProbability(result.threshold) ||
    !Array.isArray(result.modelContributions) ||
    result.modelContributions.length === 0
  ) {
    throw new AnalysisRequestError(
      'Backend response did not match the expected prediction format.',
      'server',
      true
    );
  }
  return result;
}

export async function fetchHealth(externalSignal?: AbortSignal): Promise<HealthResponse> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), HEALTH_TIMEOUT_MS);

  const onExternalAbort = () => controller.abort();
  externalSignal?.addEventListener('abort', onExternalAbort, { once: true });

  try {
    const res = await fetch(buildUrl('/api/v1/health'), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new AnalysisRequestError(await parseErrorDetail(res), 'server', true);
    }
    return (await res.json()) as HealthResponse;
  } catch (err) {
    if (err instanceof AnalysisRequestError) throw err;
    throw new AnalysisRequestError(
      'Unable to reach the OriginX backend API. Ensure the FastAPI server is running.',
      'network',
      true
    );
  } finally {
    window.clearTimeout(timeoutId);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }
}

export async function requestAnalysis(
  text: string,
  externalSignal?: AbortSignal
): Promise<AnalysisResult> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  const onExternalAbort = () => controller.abort();
  externalSignal?.addEventListener('abort', onExternalAbort, { once: true });

  try {
    const res = await fetch(buildUrl('/api/v1/analyze'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ text }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const detail = await parseErrorDetail(res);
      const isValidation = res.status === 400 || res.status === 422;
      throw new AnalysisRequestError(
        detail,
        isValidation ? 'text' : 'server',
        !isValidation
      );
    }

    const payload: unknown = await res.json();
    return assertValidAnalysisResult(payload);
  } catch (err) {
    if (err instanceof AnalysisRequestError) throw err;
    if (err instanceof DOMException && err.name === 'AbortError') {
      if (externalSignal?.aborted) {
        throw new AnalysisRequestError('Analysis request was cancelled.', 'network', true);
      }
      throw new AnalysisRequestError(
        'Analysis timed out after 60 seconds. Please retry or try a shorter passage.',
        'network',
        true
      );
    }
    throw new AnalysisRequestError(
      'Could not connect to the OriginX backend. Verify the FastAPI server is running on port 8000 and try again.',
      'network',
      true
    );
  } finally {
    window.clearTimeout(timeoutId);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }
}
