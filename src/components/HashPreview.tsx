import { Copy, Hash, RotateCcw } from 'lucide-react';
import { clsx } from 'clsx';
import { useTranslation } from 'react-i18next';
import { ProgressBar } from './ProgressBar';
import { CopyButton } from './CopyButton';
import { HashProgress, HashResult } from '@/types';

interface HashPreviewProps {
  isHashing: boolean;
  progress: HashProgress | null;
  result: HashResult | null;
  error: string | null;
  onReset: () => void;
  className?: string;
}

export function HashPreview({
  isHashing,
  progress,
  result,
  error,
  onReset,
  className,
}: HashPreviewProps) {
  const { t } = useTranslation();

  if (!isHashing && !progress && !result && !error) {
    return null;
  }

  return (
    <div className={clsx('bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6', className)}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Hash className="h-5 w-5 text-primary-600" />
          <span className="font-medium text-gray-900 dark:text-white">
            {t('hash.sha256')}
          </span>
        </div>
        {(result || error) && (
          <button
            onClick={onReset}
            className="inline-flex items-center gap-2 px-3 py-1.5 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
          >
            <RotateCcw className="h-4 w-4" />
            {t('common.reset')}
          </button>
        )}
      </div>

      {isHashing && progress && (
        <div className="space-y-4">
          <div className="text-sm text-gray-600 dark:text-gray-400">
            {t('hash.calculating')}
          </div>
          <ProgressBar 
            value={progress.percentage} 
            showPercentage={true}
            color="primary"
          />
        </div>
      )}

      {result && (
        <div className="space-y-4">
          <div className="text-sm text-success-600 dark:text-success-400 font-medium">
            {t('hash.completed')}
          </div>
          <div className="bg-gray-50 dark:bg-gray-700 rounded-md p-4">
            <div className="flex items-center justify-between gap-2">
              <code className="text-sm font-mono text-gray-900 dark:text-white break-all">
                {result.hash}
              </code>
              <CopyButton
                text={result.hash}
                size="sm"
                onCopy={() => {
                  // Show toast or notification
                }}
              />
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="text-error-600 dark:text-error-400 text-sm">
          {error}
        </div>
      )}
    </div>
  );
}