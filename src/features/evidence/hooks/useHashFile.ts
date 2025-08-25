import { useState, useEffect, useRef } from 'react';
import { HashProgress, HashResult } from '@/types';

interface UseHashFileState {
  isHashing: boolean;
  progress: HashProgress | null;
  result: HashResult | null;
  error: string | null;
}

export function useHashFile() {
  const [state, setState] = useState<UseHashFileState>({
    isHashing: false,
    progress: null,
    result: null,
    error: null,
  });

  const workerRef = useRef<Worker | null>(null);
  const currentFileRef = useRef<File | null>(null);

  useEffect(() => {
    // Initialize worker
    workerRef.current = new Worker(new URL('../../../workers/hashWorker.ts', import.meta.url), {
      type: 'module'
    });

    workerRef.current.onmessage = (event) => {
      const { type } = event.data;

      switch (type) {
        case 'progress':
          setState(prev => ({
            ...prev,
            progress: {
              loaded: event.data.loaded,
              total: event.data.total,
              percentage: event.data.percentage,
            },
          }));
          break;

        case 'result':
          const file = currentFileRef.current;
          if (file) {
            setState(prev => ({
              ...prev,
              isHashing: false,
              result: {
                hash: event.data.hash,
                filename: file.name,
                size: file.size,
                mime: file.type,
              },
            }));
          }
          break;

        case 'error':
          setState(prev => ({
            ...prev,
            isHashing: false,
            error: event.data.error,
          }));
          break;
      }
    };

    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
      }
    };
  }, []);

  const hashFile = (file: File) => {
    if (!workerRef.current) {
      setState(prev => ({
        ...prev,
        error: 'Worker not initialized',
      }));
      return;
    }

    currentFileRef.current = file;
    setState({
      isHashing: true,
      progress: null,
      result: null,
      error: null,
    });

    workerRef.current.postMessage({
      type: 'hash',
      file,
      chunkSize: 1024 * 1024, // 1MB chunks
    });
  };

  const reset = () => {
    setState({
      isHashing: false,
      progress: null,
      result: null,
      error: null,
    });
    currentFileRef.current = null;
  };

  return {
    ...state,
    hashFile,
    reset,
  };
}