import { useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { ExternalLink, Shield, CheckCircle } from 'lucide-react';
import { CopyButton } from './CopyButton';
import { useTranslation } from 'react-i18next';
import { clsx } from 'clsx';

interface QRCardProps {
  url: string;
  size?: number;
  className?: string;
}

export function QRCard({ url, size = 200, className }: QRCardProps) {
  const { t } = useTranslation();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, url, {
        width: size,
        margin: 1,
        color: {
          dark: '#1f2937',
          light: '#ffffff'
        }
      });
    }
  }, [url, size]);

  const handleOpenUrl = () => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className={clsx('relative glass-effect rounded-2xl border border-white/20 dark:border-gray-700/30 p-8 fade-in-up', className)}>
      {/* Background gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 via-transparent to-secondary-500/5 rounded-2xl"></div>
      
      {/* Header with branding */}
      <div className="relative text-center space-y-6">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl blur-lg opacity-30 animate-pulse"></div>
            <div className="relative bg-gradient-to-r from-primary-500 to-primary-600 p-3 rounded-xl shadow-lg">
              <Shield className="h-6 w-6 text-white" />
            </div>
          </div>
          <div className="text-left">
            <h3 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-200 bg-clip-text text-transparent">
              {t('certificate.qrCode')}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              Digital Certificate
            </p>
          </div>
        </div>
        
        {/* QR Code with enhanced styling */}
        <div className="flex justify-center">
          <div className="relative p-4 bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-200/50 dark:border-gray-700/50">
            <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 to-secondary-500/10 rounded-2xl"></div>
            <canvas 
              ref={canvasRef} 
              className="relative rounded-xl shadow-lg" 
            />
            
            {/* Verification badge */}
            <div className="absolute -top-2 -right-2 bg-gradient-to-r from-success-500 to-emerald-500 p-2 rounded-full shadow-lg">
              <CheckCircle className="h-4 w-4 text-white" />
            </div>
          </div>
        </div>

        {/* Enhanced URL section */}
        <div className="space-y-4">
          <div className="flex items-center justify-center gap-2">
            <div className="h-px bg-gradient-to-r from-transparent via-gray-300 dark:via-gray-600 to-transparent flex-1"></div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 px-3">
              {t('certificate.verifyUrl')}
            </p>
            <div className="h-px bg-gradient-to-r from-transparent via-gray-300 dark:via-gray-600 to-transparent flex-1"></div>
          </div>
          
          <div className="glass-effect rounded-xl p-4 border border-white/20 dark:border-gray-700/30">
            <div className="flex items-center gap-3">
              <code className="flex-1 text-sm text-gray-900 dark:text-white font-mono bg-gray-50 dark:bg-gray-800/50 px-3 py-2 rounded-lg truncate">
                {url}
              </code>
              <div className="flex items-center gap-2">
                <CopyButton text={url} size="sm" className="hover-scale" />
                <button
                  onClick={handleOpenUrl}
                  className="p-2 bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 hover:bg-primary-200 dark:hover:bg-primary-900/50 rounded-lg transition-all duration-200 hover-scale"
                  title="Open URL"
                >
                  <ExternalLink size={16} />
                </button>
              </div>
            </div>
          </div>
          
          {/* Trust indicators */}
          <div className="flex items-center justify-center gap-4 text-xs text-gray-500 dark:text-gray-400">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-success-500 rounded-full animate-pulse"></div>
              <span>Verified</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-primary-500 rounded-full animate-pulse"></div>
              <span>Secure</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-secondary-500 rounded-full animate-pulse"></div>
              <span>Authentic</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}