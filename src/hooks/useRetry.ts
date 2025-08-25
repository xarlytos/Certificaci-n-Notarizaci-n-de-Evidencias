import { useState, useCallback } from 'react';

interface RetryOptions {
  maxRetries?: number;
  delay?: number;
  backoff?: boolean;
  onRetry?: (attempt: number, error: Error) => void;
  onMaxRetriesReached?: (error: Error) => void;
}

export function useRetry<T extends any[], R>(
  fn: (...args: T) => Promise<R>,
  options: RetryOptions = {}
) {
  const {
    maxRetries = 3,
    delay = 1000,
    backoff = true,
    onRetry,
    onMaxRetriesReached,
  } = options;

  const [isRetrying, setIsRetrying] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [lastError, setLastError] = useState<Error | null>(null);

  const execute = useCallback(
    async (...args: T): Promise<R> => {
      let currentRetry = 0;
      let currentDelay = delay;

      while (currentRetry <= maxRetries) {
        try {
          if (currentRetry > 0) {
            setIsRetrying(true);
          }

          const result = await fn(...args);
          
          setIsRetrying(false);
          setRetryCount(0);
          setLastError(null);
          
          return result;
        } catch (error) {
          const errorObj = error instanceof Error ? error : new Error(String(error));
          setLastError(errorObj);
          
          if (currentRetry === maxRetries) {
            setIsRetrying(false);
            setRetryCount(currentRetry);
            onMaxRetriesReached?.(errorObj);
            throw errorObj;
          }

          currentRetry++;
          setRetryCount(currentRetry);
          onRetry?.(currentRetry, errorObj);

          await new Promise(resolve => setTimeout(resolve, currentDelay));
          
          if (backoff) {
            currentDelay *= 2;
          }
        }
      }

      throw lastError;
    },
    [fn, maxRetries, delay, backoff, onRetry, onMaxRetriesReached, lastError]
  );

  const reset = useCallback(() => {
    setIsRetrying(false);
    setRetryCount(0);
    setLastError(null);
  }, []);

  return {
    execute,
    reset,
    isRetrying,
    retryCount,
    lastError,
  };
}