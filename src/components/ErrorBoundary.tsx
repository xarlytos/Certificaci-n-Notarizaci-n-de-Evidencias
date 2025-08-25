import React, { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home, Bug } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
  errorId: string;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  private retryCount = 0;
  private maxRetries = 3;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorId: '',
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error,
      errorId: Math.random().toString(36).substr(2, 9),
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({
      error,
      errorInfo,
    });

    console.error('ErrorBoundary caught an error:', error, errorInfo);
    
    this.props.onError?.(error, errorInfo);

    if (typeof window !== 'undefined') {
      localStorage.setItem(`error-${this.state.errorId}`, JSON.stringify({
        error: {
          message: error.message,
          stack: error.stack,
          name: error.name,
        },
        errorInfo: {
          componentStack: errorInfo.componentStack,
        },
        timestamp: new Date().toISOString(),
        url: window.location.href,
        userAgent: navigator.userAgent,
      }));
    }
  }

  handleRetry = () => {
    if (this.retryCount < this.maxRetries) {
      this.retryCount++;
      this.setState({
        hasError: false,
        error: undefined,
        errorInfo: undefined,
        errorId: '',
      });
    }
  };

  handleReportBug = () => {
    const errorDetails = {
      error: this.state.error?.message,
      stack: this.state.error?.stack,
      componentStack: this.state.errorInfo?.componentStack,
      timestamp: new Date().toISOString(),
      url: window.location.href,
      userAgent: navigator.userAgent,
    };

    const subject = `Bug Report - Error ID: ${this.state.errorId}`;
    const body = `Error Details:\n${JSON.stringify(errorDetails, null, 2)}`;
    
    const mailtoUrl = `mailto:support@example.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(mailtoUrl);
  };

  handleGoHome = () => {
    this.retryCount = 0;
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return <ErrorFallback 
        error={this.state.error}
        errorId={this.state.errorId}
        onRetry={this.handleRetry}
        onReportBug={this.handleReportBug}
        onGoHome={this.handleGoHome}
        canRetry={this.retryCount < this.maxRetries}
        retryCount={this.retryCount}
      />;
    }

    return this.props.children;
  }
}

interface ErrorFallbackProps {
  error?: Error;
  errorId: string;
  onRetry: () => void;
  onReportBug: () => void;
  onGoHome: () => void;
  canRetry: boolean;
  retryCount: number;
}

function ErrorFallback({ 
  error, 
  errorId, 
  onRetry, 
  onReportBug, 
  onGoHome, 
  canRetry, 
  retryCount 
}: ErrorFallbackProps) {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
        <div className="text-center mb-6">
          <div className="mx-auto w-12 h-12 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mb-4">
            <AlertTriangle size={24} className="text-red-600 dark:text-red-400" />
          </div>
          
          <h1 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            {t('error.somethingWentWrong')}
          </h1>
          
          <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
            {t('error.unexpectedError')}
          </p>

          <div className="bg-gray-50 dark:bg-gray-700 rounded p-3 mb-4">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
              {t('error.errorId')}: <code className="font-mono">{errorId}</code>
            </p>
            {retryCount > 0 && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {t('error.retryAttempts')}: {retryCount}/3
              </p>
            )}
          </div>

          {error && process.env.NODE_ENV === 'development' && (
            <details className="text-left mb-4">
              <summary className="text-sm text-gray-600 dark:text-gray-400 cursor-pointer hover:text-gray-800 dark:hover:text-gray-200">
                {t('error.technicalDetails')}
              </summary>
              <div className="mt-2 p-3 bg-red-50 dark:bg-red-900/10 rounded text-xs font-mono text-red-800 dark:text-red-200 overflow-auto max-h-32">
                <div className="font-semibold mb-1">{error.name}: {error.message}</div>
                {error.stack && (
                  <pre className="whitespace-pre-wrap text-xs opacity-75">
                    {error.stack}
                  </pre>
                )}
              </div>
            </details>
          )}
        </div>

        <div className="space-y-3">
          {canRetry && (
            <button
              onClick={onRetry}
              className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
            >
              <RefreshCw size={16} />
              <span>{t('error.tryAgain')}</span>
            </button>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={onGoHome}
              className="flex items-center justify-center space-x-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              <Home size={16} />
              <span>{t('error.goHome')}</span>
            </button>

            <button
              onClick={onReportBug}
              className="flex items-center justify-center space-x-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              <Bug size={16} />
              <span>{t('error.reportBug')}</span>
            </button>
          </div>
        </div>

        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {t('error.persistentIssue')}
          </p>
        </div>
      </div>
    </div>
  );
}

export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  errorBoundaryProps?: Omit<ErrorBoundaryProps, 'children'>
) {
  const WrappedComponent = (props: P) => (
    <ErrorBoundary {...errorBoundaryProps}>
      <Component {...props} />
    </ErrorBoundary>
  );

  WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name})`;
  
  return WrappedComponent;
}