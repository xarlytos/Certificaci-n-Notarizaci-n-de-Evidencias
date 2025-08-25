import { useState, useEffect, Suspense } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Share, QrCode, ZoomIn, Settings, FileText, Eye } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { QRCard } from '@/components/QRCard';
import { CopyButton } from '@/components/CopyButton';
import { PrintButton } from '@/components/PrintButton';
import { Skeleton } from '@/components/Skeleton';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { Breadcrumb } from '@/components/Breadcrumb';
import { Tooltip } from '@/components/Tooltip';
import { ToastProvider } from '@/components/Toast';
import { QRZoomModal } from '@/components/QRZoomModal';
import { ExportButton } from '@/components/ExportButton';
import { EditableTag } from '@/components/EditableTag';
import { AccessibilityControls } from '@/components/AccessibilityControls';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { LazyVerificationHistory, LazyHashComparison, LazyQRSheet } from '@/components/LazyComponent';
import { evidenceService } from '../services/evidenceMock';
import { formatDate } from '@/lib/time';
import { formatFileSize } from '../utils/file';
import { Evidence } from '@/types';
import { useRetry } from '@/hooks/useRetry';
import { useCachedData } from '@/hooks/useCache';

export function EvidenceDetailPage() {
  const { t, i18n } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const [evidence, setEvidence] = useState<Evidence | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [qrSheetOpen, setQrSheetOpen] = useState(false);
  const [qrZoomOpen, setQrZoomOpen] = useState(false);
  const [showVerificationHistory, setShowVerificationHistory] = useState(false);
  const [showHashComparison, setShowHashComparison] = useState(false);
  const [isShareLoading, setIsShareLoading] = useState(false);

  const shouldAutoPrint = location.state?.print === true;
  const verifyUrl = `${window.location.origin}/verify?id=${id}`;

  const { execute: retryLoadEvidence, isRetrying, retryCount } = useRetry(
    async (evidenceId: string) => {
      const data = await evidenceService.getById(evidenceId);
      return data;
    },
    {
      maxRetries: 3,
      delay: 1000,
      backoff: true,
    }
  );

  const { data: cachedEvidence } = useCachedData(
    `evidence-${id}`,
    async (evidenceId: string) => evidenceService.getById(evidenceId),
    {
      ttl: 5 * 60 * 1000,
      persistToStorage: true,
      staleWhileRevalidate: true,
    }
  );

  useEffect(() => {
    if (id) {
      loadEvidence(id);
    }
  }, [id]);

  useEffect(() => {
    if (shouldAutoPrint && evidence) {
      setTimeout(() => window.print(), 100);
    }
  }, [shouldAutoPrint, evidence]);

  const loadEvidence = async (evidenceId: string) => {
    try {
      setIsLoading(true);
      setError(null);
      
      if (cachedEvidence) {
        setEvidence(cachedEvidence);
        setIsLoading(false);
        return;
      }
      
      const data = await retryLoadEvidence(evidenceId);
      setEvidence(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load evidence');
    } finally {
      setIsLoading(false);
    }
  };

  const handleShare = async () => {
    setIsShareLoading(true);
    try {
      if (navigator.share) {
        try {
          await navigator.share({
            title: `Evidence Certificate: ${evidence?.filename}`,
            text: `Verify this digital evidence certificate`,
            url: verifyUrl,
          });
        } catch (err) {
          if (err instanceof Error && err.name !== 'AbortError') {
            await navigator.clipboard.writeText(verifyUrl);
          }
        }
      } else {
        await navigator.clipboard.writeText(verifyUrl);
      }
    } catch (error) {
      console.error('Share failed:', error);
    } finally {
      setIsShareLoading(false);
    }
  };

  const handleTagSave = async (newTag: string | undefined) => {
    if (!evidence) return;
    
    try {
      const updatedEvidence = { ...evidence, tag: newTag };
      await evidenceService.update(evidence.id, updatedEvidence);
      setEvidence(updatedEvidence);
    } catch (error) {
      console.error('Failed to update tag:', error);
      throw error;
    }
  };

  if (isLoading || isRetrying) {
    return (
      <ToastProvider>
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Breadcrumb />
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <Skeleton className="h-8 w-64" />
              <div className="flex items-center space-x-2">
                <AccessibilityControls />
              </div>
            </div>
            {isRetrying && (
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <div className="flex items-center space-x-2">
                  <LoadingSpinner size="sm" />
                  <span className="text-blue-800 dark:text-blue-200">
                    {t('common.retrying')} ({retryCount}/3)
                  </span>
                </div>
              </div>
            )}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-6">
                <Skeleton className="h-64 w-full" />
                <Skeleton className="h-32 w-full" />
              </div>
              <Skeleton className="h-80 w-full" />
            </div>
          </div>
        </div>
      </ToastProvider>
    );
  }

  if (error || !evidence) {
    return (
      <ToastProvider>
        <ErrorBoundary>
          <div className="max-w-4xl mx-auto px-4 py-8">
            <Breadcrumb />
            <div className="text-center py-12">
              <p className="text-red-600 dark:text-red-400 mb-4">
                {error || t('error.evidenceNotFound')}
              </p>
              <div className="space-y-2">
                <button
                  onClick={() => id && loadEvidence(id)}
                  className="mr-4 px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700"
                >
                  {t('common.retry')}
                </button>
                <button
                  onClick={() => navigate('/evidence/history')}
                  className="text-primary-600 hover:text-primary-800 font-medium"
                >
                  {t('nav.backToHistory')}
                </button>
              </div>
            </div>
          </div>
        </ErrorBoundary>
      </ToastProvider>
    );
  }

  return (
    <ToastProvider>
      <ErrorBoundary>
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Breadcrumb />
          
          <div className="mb-8 print:mb-4">
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-800 mb-4 print:hidden"
              onKeyDown={(e) => e.key === 'Enter' && navigate(-1)}
              aria-label={t('nav.goBack')}
            >
              <ArrowLeft size={18} />
              {t('nav.back')}
            </button>
            
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white print:text-2xl">
                  {t('certificate.title')}
                </h1>
                <p className="text-gray-600 dark:text-gray-400 print:text-gray-800">
                  {t('certificate.subtitle')}
                </p>
              </div>
              
              <div className="flex items-center gap-2 print:hidden">
                <Tooltip content={t('accessibility.controls')}>
                  <AccessibilityControls />
                </Tooltip>
                
                <Tooltip content={t('verification.showHistory')}>
                  <button
                    onClick={() => setShowVerificationHistory(!showVerificationHistory)}
                    className={`p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors ${
                      showVerificationHistory ? 'bg-gray-100 dark:bg-gray-700' : ''
                    }`}
                    aria-label={t('verification.toggleHistory')}
                  >
                    <Eye size={20} />
                  </button>
                </Tooltip>
                
                <Tooltip content={t('hash.compareFile')}>
                  <button
                    onClick={() => setShowHashComparison(!showHashComparison)}
                    className={`p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors ${
                      showHashComparison ? 'bg-gray-100 dark:bg-gray-700' : ''
                    }`}
                    aria-label={t('hash.toggleComparison')}
                  >
                    <FileText size={20} />
                  </button>
                </Tooltip>
                
                <Tooltip content={t('qr.zoomView')}>
                  <button
                    onClick={() => setQrZoomOpen(true)}
                    className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
                    aria-label={t('qr.openZoom')}
                  >
                    <ZoomIn size={20} />
                  </button>
                </Tooltip>
                
                <Tooltip content={t('qr.showCode')}>
                  <button
                    onClick={() => setQrSheetOpen(true)}
                    className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
                    aria-label={t('qr.openSheet')}
                  >
                    <QrCode size={20} />
                  </button>
                </Tooltip>
                
                <Tooltip content={t('common.share')}>
                  <button
                    onClick={handleShare}
                    disabled={isShareLoading}
                    className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors disabled:opacity-50"
                    aria-label={t('common.shareEvidence')}
                  >
                    {isShareLoading ? <LoadingSpinner size="sm" /> : <Share size={20} />}
                  </button>
                </Tooltip>
                
                <ExportButton evidence={evidence} verifyUrl={verifyUrl} />
                <PrintButton />
              </div>
            </div>
          </div>

          {showVerificationHistory && (
            <div className="mb-8 print:hidden">
              <Suspense fallback={<LoadingSpinner size="sm" text={t('common.loading')} />}>
                <LazyVerificationHistory evidenceId={evidence.id} />
              </Suspense>
            </div>
          )}
          
          {showHashComparison && (
            <div className="mb-8 print:hidden">
              <Suspense fallback={<LoadingSpinner size="sm" text={t('common.loading')} />}>
                <LazyHashComparison expectedHash={evidence.hash} />
              </Suspense>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 print:grid-cols-1">
            <div className="space-y-6">
              <div className="bg-white dark:bg-gray-800 print:bg-white rounded-lg border border-gray-200 dark:border-gray-700 print:border-gray-300 p-6">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white print:text-gray-900 mb-6">
                  {t('certificate.details')}
                </h2>
                
                <dl className="space-y-4">
                  <div>
                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 print:text-gray-600">
                      <Tooltip content={t('certificate.idTooltip')} position="right">
                        <span className="border-b border-dotted border-gray-400">
                          {t('certificate.id')}
                        </span>
                      </Tooltip>
                    </dt>
                    <dd className="mt-1 flex items-center gap-2">
                      <code className="text-sm text-gray-900 dark:text-white print:text-gray-900">
                        {evidence.id}
                      </code>
                      <CopyButton text={evidence.id} size="sm" className="print:hidden" />
                    </dd>
                  </div>

                  <div>
                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 print:text-gray-600">
                      {t('certificate.filename')}
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 dark:text-white print:text-gray-900">
                      {evidence.filename}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 print:text-gray-600">
                      {t('certificate.size')}
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 dark:text-white print:text-gray-900">
                      {formatFileSize(evidence.size)}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 print:text-gray-600">
                      {t('certificate.date')}
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 dark:text-white print:text-gray-900">
                      {formatDate(evidence.createdAt, i18n.language as 'es' | 'en')}
                    </dd>
                  </div>

                  {evidence.title && (
                    <div>
                      <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 print:text-gray-600">
                        {t('metadata.title')}
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900 dark:text-white print:text-gray-900">
                        {evidence.title}
                      </dd>
                    </div>
                  )}

                  <div>
                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 print:text-gray-600">
                      {t('metadata.tag')}
                    </dt>
                    <dd className="mt-1 print:hidden">
                      <EditableTag
                        initialTag={evidence.tag}
                        onSave={handleTagSave}
                      />
                    </dd>
                    {evidence.tag && (
                      <dd className="mt-1 hidden print:block">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          {evidence.tag}
                        </span>
                      </dd>
                    )}
                  </div>
                </dl>
              </div>

              <div className="bg-white dark:bg-gray-800 print:bg-white rounded-lg border border-gray-200 dark:border-gray-700 print:border-gray-300 p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white print:text-gray-900 mb-4">
                  <Tooltip content={t('certificate.hashTooltip')} position="right">
                    <span className="border-b border-dotted border-gray-400">
                      {t('certificate.hash')}
                    </span>
                  </Tooltip>
                </h3>
                <div className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-700 print:bg-gray-50 rounded font-mono text-sm">
                  <span className="flex-1 break-all text-gray-900 dark:text-white print:text-gray-900">
                    {evidence.hash}
                  </span>
                  <CopyButton text={evidence.hash} size="sm" className="print:hidden" />
                </div>
              </div>

            {evidence.note && (
              <div className="bg-white dark:bg-gray-800 print:bg-white rounded-lg border border-gray-200 dark:border-gray-700 print:border-gray-300 p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white print:text-gray-900 mb-4">
                  {t('metadata.note')}
                </h3>
                <p className="text-sm text-gray-700 dark:text-gray-300 print:text-gray-700 whitespace-pre-wrap">
                  {evidence.note}
                </p>
              </div>
            )}
          </div>

          <div className="print:hidden">
            <QRCard url={verifyUrl} />
          </div>
        </div>

          <div className="hidden print:block mt-8 pt-4 border-t border-gray-200 text-center">
            <p className="text-xs text-gray-500">{t('print.footer')}</p>
            <p className="text-xs text-gray-400 mt-1">
              {t('print.verificationUrl')}: {verifyUrl}
            </p>
          </div>
        </div>

        <Suspense fallback={<LoadingSpinner size="sm" />}>
          <LazyQRSheet
            isOpen={qrSheetOpen}
            onClose={() => setQrSheetOpen(false)}
            url={verifyUrl}
            evidenceId={evidence.id}
          />
        </Suspense>

        <QRZoomModal
          isOpen={qrZoomOpen}
          onClose={() => setQrZoomOpen(false)}
          url={verifyUrl}
          evidenceId={evidence.id}
        />
      </ErrorBoundary>
    </ToastProvider>
  );
}