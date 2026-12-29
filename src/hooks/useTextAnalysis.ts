import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  AnalysisError,
  AnalysisResult,
  AnalysisStatus,
  BackendHealthStatus,
  HealthResponse,
} from '@/types/analysis';
import {
  AnalysisRequestError,
  countWords,
  fetchHealth,
  requestAnalysis,
  validateInput,
} from '@/services/analysisService';

export function useTextAnalysis() {
  const [text, setText] = useState('');
  const [status, setStatus] = useState<AnalysisStatus>('idle');
  const [error, setError] = useState<AnalysisError | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const [healthStatus, setHealthStatus] = useState<BackendHealthStatus>('checking');
  const [healthInfo, setHealthInfo] = useState<HealthResponse | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  const wordCount = useMemo(() => countWords(text), [text]);
  const charCount = text.length;

  const checkHealth = useCallback(async () => {
    setHealthStatus('checking');
    try {
      const info = await fetchHealth();
      setHealthInfo(info);
      setHealthStatus(info.status === 'ok' && info.modelsLoaded ? 'online' : 'degraded');
    } catch {
      setHealthInfo(null);
      setHealthStatus('offline');
    }
  }, []);

  useEffect(() => {
    void checkHealth();
    return () => {
      abortRef.current?.abort();
    };
  }, [checkHealth]);

  const clearText = useCallback(() => {
    abortRef.current?.abort();
    setText('');
    setError(null);
    setResult(null);
    setStatus('idle');
  }, []);

  const pasteText = useCallback(async () => {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip) {
        setText((prev) => (prev ? `${prev}\n${clip}` : clip));
        setError(null);
      }
    } catch {
      setError({
        message: 'Clipboard access was blocked by your browser. Paste manually with Ctrl/Cmd+V instead.',
        field: 'text',
        retryable: false,
      });
    }
  }, []);

  const runAnalysis = useCallback(async (inputText: string) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setError(null);
    setResult(null);

    const validationError = validateInput(inputText);
    if (validationError) {
      setError({ message: validationError, field: 'text', retryable: false });
      setStatus('error');
      return;
    }

    setStatus('loading');
    try {
      const res = await requestAnalysis(inputText, controller.signal);
      if (controller.signal.aborted) return;
      setResult(res);
      setStatus('success');
      if (healthStatus === 'offline') {
        void checkHealth();
      }
    } catch (err) {
      if (controller.signal.aborted) return;
      if (err instanceof AnalysisRequestError) {
        setError({
          message: err.message,
          field: err.field,
          retryable: err.retryable,
        });
        if (err.field === 'network') {
          setHealthStatus('offline');
        }
      } else {
        setError({
          message: 'Something went wrong while analyzing the text. Please try again.',
          field: 'network',
          retryable: true,
        });
      }
      setStatus('error');
    }
  }, [checkHealth, healthStatus]);

  const analyze = useCallback(async () => {
    await runAnalysis(text);
  }, [runAnalysis, text]);

  const retry = useCallback(async () => {
    await runAnalysis(text);
  }, [runAnalysis, text]);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setText('');
    setStatus('idle');
    setError(null);
    setResult(null);
  }, []);

  return {
    text,
    setText,
    wordCount,
    charCount,
    status,
    error,
    result,
    healthStatus,
    healthInfo,
    checkHealth,
    clearText,
    pasteText,
    analyze,
    retry,
    reset,
  };
}
