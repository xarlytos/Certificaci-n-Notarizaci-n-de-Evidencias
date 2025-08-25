import { useEffect, useRef } from 'react';
import { X, Download, Share2, Shield } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { QRCard } from '@/components/QRCard';
import { PrintButton } from '@/components/PrintButton';
import { trapFocus } from '@/lib/a11y';

interface QRSheetProps {
  isOpen: boolean;
  onClose: () => void;
  url: string;
  evidenceId: string;
}

export function QRSheet({ isOpen, onClose, url, evidenceId }: QRSheetProps) {
  const { t } = useTranslation();
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && sheetRef.current) {
      const cleanup = trapFocus(sheetRef.current);
      const firstButton = sheetRef.current.querySelector('button') as HTMLElement;
      if (firstButton) {
        firstButton.focus();
      }
      
      return cleanup;
    }
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        {/* Enhanced backdrop with blur effect */}
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-all duration-300"
          onClick={onClose}
        />
        
        {/* Modal container with enhanced styling */}
        <div
          ref={sheetRef}
          className="relative glass-effect rounded-2xl shadow-2xl max-w-2xl w-full p-8 border border-white/20 dark:border-gray-700/30 scale-in"
        >
          {/* Background gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 via-transparent to-secondary-500/5 rounded-2xl"></div>
          
          {/* Header with enhanced design */}
          <div className="relative flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl blur-lg opacity-30 animate-pulse"></div>
                <div className="relative bg-gradient-to-r from-primary-500 to-primary-600 p-3 rounded-xl shadow-lg">
                  <Shield className="h-6 w-6 text-white" />
                </div>
              </div>
              <div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-200 bg-clip-text text-transparent">
                  {t('certificate.qrCode')}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                  Digital Certificate Verification
                </p>
              </div>
            </div>
            
            <button
              onClick={onClose}
              className="p-3 bg-gray-100/80 dark:bg-gray-800/80 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-xl transition-all duration-200 hover-scale backdrop-blur-sm"
              aria-label="Close"
            >
              <X size={20} className="text-gray-600 dark:text-gray-400" />
            </button>
          </div>

          {/* QR Card with enhanced spacing */}
          <div className="relative mb-8">
            <QRCard url={url} className="border-0 bg-transparent p-0" />
          </div>

          {/* Enhanced action buttons */}
          <div className="relative flex flex-wrap gap-3 justify-center">
            <PrintButton 
              onPrint={() => window.open(`/evidence/${evidenceId}`, '_blank')} 
              className="hover-lift"
            />
            
            <button className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-secondary-500 to-secondary-600 text-white rounded-xl hover:from-secondary-600 hover:to-secondary-700 transition-all duration-200 shadow-lg hover-scale">
              <Download size={16} />
              <span className="font-medium">Download</span>
            </button>
            
            <button className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl hover:from-primary-600 hover:to-primary-700 transition-all duration-200 shadow-lg hover-scale">
              <Share2 size={16} />
              <span className="font-medium">Share</span>
            </button>
          </div>
          
          {/* Decorative elements */}
          <div className="absolute top-4 right-4 w-32 h-32 bg-gradient-to-br from-primary-500/10 to-secondary-500/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-4 left-4 w-24 h-24 bg-gradient-to-tr from-secondary-500/10 to-primary-500/10 rounded-full blur-2xl"></div>
        </div>
      </div>
    </div>
  );
}