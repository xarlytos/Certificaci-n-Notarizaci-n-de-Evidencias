import { useState, useEffect } from 'react';
import { Clock, MapPin, Monitor } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { VerificationHistory } from '@/types';
import { formatDate } from '@/lib/time';
import { LoadingSpinner } from './LoadingSpinner';

interface VerificationHistoryProps {
  evidenceId: string;
  className?: string;
}

export function VerificationHistoryComponent({ evidenceId, className = '' }: VerificationHistoryProps) {
  const { t, i18n } = useTranslation();
  const [history, setHistory] = useState<VerificationHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    loadVerificationHistory();
  }, [evidenceId]);

  const loadVerificationHistory = async () => {
    try {
      setIsLoading(true);
      const mockHistory: VerificationHistory[] = [
        {
          id: '1',
          evidenceId,
          timestamp: new Date(Date.now() - 86400000).toISOString(),
          ipAddress: '192.168.1.100',
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          location: { country: 'Spain', city: 'Madrid' }
        },
        {
          id: '2',
          evidenceId,
          timestamp: new Date(Date.now() - 172800000).toISOString(),
          ipAddress: '10.0.0.50',
          userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15',
          location: { country: 'Spain', city: 'Barcelona' }
        }
      ];
      
      setTimeout(() => {
        setHistory(mockHistory);
        setIsLoading(false);
      }, 500);
    } catch (error) {
      console.error('Error loading verification history:', error);
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className={`bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 ${className}`}>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          {t('verification.history')}
        </h3>
        <LoadingSpinner size="sm" text={t('common.loading')} />
      </div>
    );
  }

  const displayedHistory = isExpanded ? history : history.slice(0, 3);

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          {t('verification.history')}
        </h3>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {history.length} {t('verification.totalVerifications')}
        </span>
      </div>

      {history.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          {t('verification.noHistory')}
        </p>
      ) : (
        <>
          <div className="space-y-3">
            {displayedHistory.map((item) => (
              <div
                key={item.id}
                className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
              >
                <div className="flex-shrink-0 mt-1">
                  <Clock size={16} className="text-gray-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {t('verification.verified')}
                    </p>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {formatDate(item.timestamp, i18n.language as 'es' | 'en')}
                    </span>
                  </div>
                  
                  <div className="mt-1 flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
                    {item.location && (
                      <div className="flex items-center space-x-1">
                        <MapPin size={12} />
                        <span>{item.location.city}, {item.location.country}</span>
                      </div>
                    )}
                    
                    {item.userAgent && (
                      <div className="flex items-center space-x-1">
                        <Monitor size={12} />
                        <span className="truncate max-w-32">
                          {item.userAgent.includes('Chrome') ? 'Chrome' :
                           item.userAgent.includes('Firefox') ? 'Firefox' :
                           item.userAgent.includes('Safari') ? 'Safari' : 'Unknown'}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  {item.ipAddress && (
                    <div className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                      IP: {item.ipAddress.replace(/\d+$/, '***')}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {history.length > 3 && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="mt-3 text-sm text-primary-600 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-300"
            >
              {isExpanded ? t('common.showLess') : t('common.showMore')} 
              {!isExpanded && ` (${history.length - 3} more)`}
            </button>
          )}
        </>
      )}
    </div>
  );
}