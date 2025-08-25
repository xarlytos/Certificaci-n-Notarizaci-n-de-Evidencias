import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, File, AlertCircle, CheckCircle, X } from 'lucide-react';
import { clsx } from 'clsx';
import { useTranslation } from 'react-i18next';
import { formatFileSize } from '@/features/evidence/utils/file';

interface DropzoneUploaderProps {
  onFileSelect: (file: File) => void;
  accept?: Record<string, string[]>;
  maxSize?: number;
  className?: string;
  disabled?: boolean;
}

const DEFAULT_ACCEPT = {
  'application/pdf': ['.pdf'],
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
};

const DEFAULT_MAX_SIZE = 20 * 1024 * 1024; // 20MB

export function DropzoneUploader({
  onFileSelect,
  accept = DEFAULT_ACCEPT,
  maxSize = DEFAULT_MAX_SIZE,
  className,
  disabled = false,
}: DropzoneUploaderProps) {
  const { t } = useTranslation();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback(
    (acceptedFiles: File[], rejectedFiles: any[]) => {
      setError(null);

      if (rejectedFiles.length > 0) {
        const rejection = rejectedFiles[0];
        if (rejection.errors[0]?.code === 'file-too-large') {
          setError(t('upload.validationError.tooLarge', { size: formatFileSize(maxSize) }));
        } else if (rejection.errors[0]?.code === 'file-invalid-type') {
          setError(t('upload.validationError.invalidType'));
        }
        return;
      }

      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        setSelectedFile(file);
        onFileSelect(file);
      }
    },
    [onFileSelect, maxSize, t]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    maxSize,
    multiple: false,
    disabled,
  });

  const allowedTypesText = Object.keys(accept).map(type => {
    if (type === 'application/pdf') return 'PDF';
    if (type === 'image/png') return 'PNG';
    if (type === 'image/jpeg') return 'JPEG';
    return type;
  }).join(', ');

  const resetFile = () => {
    setSelectedFile(null);
    setError(null);
  };

  return (
    <div className={clsx('w-full', className)}>
      <div
        {...getRootProps()}
        className={clsx(
          'relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-300 overflow-hidden group',
          isDragActive
            ? 'border-primary-400 bg-gradient-to-br from-primary-50 to-primary-100 dark:from-primary-900/20 dark:to-primary-800/20 scale-105 shadow-lg shadow-primary-500/25'
            : selectedFile
            ? 'border-success-400 bg-gradient-to-br from-success-50 to-emerald-50 dark:from-success-900/20 dark:to-emerald-900/20 shadow-lg shadow-success-500/25'
            : 'border-gray-300 dark:border-gray-600 hover:border-primary-400 hover:bg-gradient-to-br hover:from-gray-50 hover:to-primary-50 dark:hover:from-gray-800 dark:hover:to-primary-900/20 hover:shadow-lg hover:scale-102',
          disabled && 'cursor-not-allowed opacity-50',
          error && 'border-error-400 bg-gradient-to-br from-error-50 to-red-50 dark:from-error-900/20 dark:to-red-900/20 shadow-lg shadow-error-500/25'
        )}
      >
        {/* Animated background effects */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
          <div className="absolute top-0 left-1/4 w-32 h-32 bg-primary-500/10 rounded-full blur-xl animate-pulse"></div>
          <div className="absolute bottom-0 right-1/4 w-24 h-24 bg-purple-500/10 rounded-full blur-xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        </div>
        
        <input {...getInputProps()} />
        
        {selectedFile ? (
          <div className="relative z-10 space-y-6 scale-in">
            {/* Success State */}
            <div className="flex flex-col items-center gap-4 fade-in-up">
              <div className="relative bounce-in">
                <div className="absolute inset-0 bg-success-500 rounded-full blur-lg opacity-20 animate-pulse"></div>
                <div className="relative bg-gradient-to-r from-success-500 to-emerald-500 p-4 rounded-full shadow-lg pulse-glow">
                  <CheckCircle className="h-12 w-12 text-white" />
                </div>
              </div>
              
              <div className="space-y-2 fade-in-up" style={{ animationDelay: '0.2s' }}>
                <p className="text-xl font-bold text-gray-900 dark:text-white">
                  {t('upload.success.title')}
                </p>
                <p className="text-lg font-medium text-success-600 dark:text-success-400">
                  {selectedFile.name}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {formatFileSize(selectedFile.size)}
                </p>
              </div>
            </div>
            
            {/* File Actions */}
            <div className="flex items-center justify-center gap-4 fade-in-up" style={{ animationDelay: '0.4s' }}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  resetFile();
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors hover-scale"
              >
                <X size={16} />
                {t('upload.actions.remove')}
              </button>
            </div>
          </div>
        ) : (
          <div className="relative z-10 space-y-6">
            {error ? (
              /* Error State */
              <div className="flex flex-col items-center gap-4 fade-in-up">
                <div className="relative bounce-in">
                  <div className="absolute inset-0 bg-error-500 rounded-full blur-lg opacity-20 animate-pulse"></div>
                  <div className="relative bg-gradient-to-r from-error-500 to-red-500 p-4 rounded-full shadow-lg pulse-glow">
                    <AlertCircle className="h-12 w-12 text-white" />
                  </div>
                </div>
                
                <div className="space-y-2 fade-in-up" style={{ animationDelay: '0.2s' }}>
                  <p className="text-xl font-bold text-error-600 dark:text-error-400">
                    {t('upload.error.title')}
                  </p>
                  <p className="text-sm text-error-500 dark:text-error-400 max-w-md">
                    {error}
                  </p>
                </div>
                
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setError(null);
                  }}
                  className="text-sm text-error-600 hover:text-error-700 font-medium underline hover-scale fade-in-up"
                  style={{ animationDelay: '0.4s' }}
                >
                  {t('upload.actions.tryAgain')}
                </button>
              </div>
            ) : (
              /* Default/Drag State */
              <div className="flex flex-col items-center gap-6 fade-in-up">
                <div className="relative scale-in">
                  <div className={clsx(
                    'absolute inset-0 rounded-full blur-lg opacity-20 transition-all duration-300',
                    isDragActive ? 'bg-primary-500 animate-pulse scale-110' : 'bg-gray-400'
                  )}></div>
                  <div className={clsx(
                    'relative p-6 rounded-full shadow-lg transition-all duration-300 hover-glow',
                    isDragActive 
                      ? 'bg-gradient-to-r from-primary-500 to-primary-600 scale-110' 
                      : 'bg-gradient-to-r from-gray-400 to-gray-500 group-hover:from-primary-400 group-hover:to-primary-500'
                  )}>
                    <Upload className={clsx(
                      'h-12 w-12 text-white transition-transform duration-300',
                      isDragActive && 'animate-bounce'
                    )} />
                  </div>
                </div>
                
                <div className="space-y-3 text-center fade-in-up" style={{ animationDelay: '0.2s' }}>
                  <p className={clsx(
                    'text-2xl font-bold transition-colors duration-300',
                    isDragActive 
                      ? 'text-primary-600 dark:text-primary-400' 
                      : 'text-gray-900 dark:text-white'
                  )}>
                    {isDragActive
                      ? t('upload.dropHere')
                      : t('upload.dragDrop')
                    }
                  </p>
                  
                  <div className="space-y-2 fade-in-up" style={{ animationDelay: '0.3s' }}>
                    <p className="text-gray-600 dark:text-gray-300">
                      {t('upload.supportedFormats', { formats: allowedTypesText })}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {t('upload.maxSize', { size: formatFileSize(maxSize) })}
                    </p>
                  </div>
                  
                  <div className="pt-2 fade-in-up" style={{ animationDelay: '0.4s' }}>
                    <span className="inline-flex items-center gap-2 px-4 py-2 bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 rounded-full text-sm font-medium hover-scale">
                      <Upload size={16} />
                      {t('upload.clickToSelect')}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
        
        {/* Animated border effect */}
        <div className={clsx(
          'absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300',
          isDragActive && 'opacity-100'
        )}>
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-primary-500 via-purple-500 to-primary-500 animate-pulse" style={{ padding: '2px' }}>
            <div className="w-full h-full rounded-2xl bg-white dark:bg-gray-900"></div>
          </div>
        </div>
      </div>
    </div>
  );
}