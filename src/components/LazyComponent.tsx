import { Suspense, lazy, ComponentType, useState, useEffect, useRef } from 'react';
import { LoadingSpinner } from './LoadingSpinner';
import { ErrorBoundary } from './ErrorBoundary';

interface LazyComponentProps {
  fallback?: React.ReactNode;
  errorFallback?: React.ReactNode;
}

export function createLazyComponent<T extends ComponentType<any>>(
  importFn: () => Promise<{ default: T }>,
  options: LazyComponentProps = {}
) {
  const LazyComponent = lazy(importFn);

  return function LazyWrapper(props: React.ComponentProps<T>) {
    const {
      fallback = <LoadingSpinner size="md" />,
      errorFallback
    } = options;

    return (
      <ErrorBoundary fallback={errorFallback}>
        <Suspense fallback={fallback}>
          <LazyComponent {...props} />
        </Suspense>
      </ErrorBoundary>
    );
  };
}

interface LazyImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallback?: React.ReactNode;
  errorFallback?: React.ReactNode;
  threshold?: number;
}

export function LazyImage({ 
  fallback = <div className="bg-gray-200 dark:bg-gray-700 animate-pulse" />,
  errorFallback = <div className="bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-400 text-sm">Failed to load</div>,
  threshold = 0.1,
  ...props 
}: LazyImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold }
    );

    observer.observe(img);

    return () => observer.disconnect();
  }, [threshold]);

  const handleLoad = () => {
    setIsLoaded(true);
    setHasError(false);
  };

  const handleError = () => {
    setHasError(true);
    setIsLoaded(false);
  };

  if (hasError) {
    return <div className={props.className}>{errorFallback}</div>;
  }

  return (
    <div ref={imgRef} className={`relative ${props.className || ''}`}>
      {!isLoaded && fallback}
      {isVisible && (
        <img
          {...props}
          onLoad={handleLoad}
          onError={handleError}
          className={`transition-opacity duration-300 ${isLoaded ? 'opacity-100' : 'opacity-0'} ${props.className || ''}`}
        />
      )}
    </div>
  );
}

export const LazyQRSheet = createLazyComponent(
  () => import('../features/evidence/components/QRSheet'),
  {
    fallback: <LoadingSpinner size="sm" text="Loading QR..." />,
  }
);

export const LazyVerificationHistory = createLazyComponent(
  () => import('./VerificationHistory').then(module => ({ default: module.VerificationHistoryComponent })),
  {
    fallback: <LoadingSpinner size="sm" text="Loading history..." />,
  }
);

export const LazyHashComparison = createLazyComponent(
  () => import('./HashComparison'),
  {
    fallback: <LoadingSpinner size="sm" text="Loading comparison tool..." />,
  }
);