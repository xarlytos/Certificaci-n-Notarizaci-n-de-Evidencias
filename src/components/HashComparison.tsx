import { useState, useRef } from 'react';
import { Upload, Check, X, FileText, AlertCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useToast } from './Toast';
import { LoadingSpinner } from './LoadingSpinner';

interface HashComparisonProps {
  expectedHash: string;
  className?: string;
}

export function HashComparison({ expectedHash, className = '' }: HashComparisonProps) {
  const { t } = useTranslation();
  const { addToast } = useToast();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isHashing, setIsHashing] = useState(false);
  const [comparisonResult, setComparisonResult] = useState<{
    hash: string;
    match: boolean;
    filename: string;
  } | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (file: File) => {
    if (file.size > 100 * 1024 * 1024) { // 100MB limit
      addToast({
        type: 'error',
        title: t('hash.fileTooLarge'),
        message: t('hash.fileSizeLimit'),
        duration: 4000
      });
      return;
    }

    calculateHash(file);
  };

  const calculateHash = async (file: File) => {
    setIsHashing(true);
    setComparisonResult(null);

    try {
      const hash = await computeSHA256(file);
      const match = hash.toLowerCase() === expectedHash.toLowerCase();
      
      setComparisonResult({
        hash,
        match,
        filename: file.name
      });

      addToast({
        type: match ? 'success' : 'warning',
        title: match ? t('hash.matchFound') : t('hash.noMatch'),
        message: match ? t('hash.integrityVerified') : t('hash.integrityWarning'),
        duration: match ? 3000 : 5000
      });
    } catch (error) {
      console.error('Hash calculation failed:', error);
      addToast({
        type: 'error',
        title: t('hash.calculationFailed'),
        message: t('hash.calculationError'),
        duration: 4000
      });
    } finally {
      setIsHashing(false);
    }
  };

  const computeSHA256 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const buffer = event.target?.result as ArrayBuffer;
          const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
          const hashArray = Array.from(new Uint8Array(hashBuffer));
          const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
          resolve(hashHex);
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = () => reject(new Error('File reading failed'));
      reader.readAsArrayBuffer(file);
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  if (!isExpanded) {
    return (
      <div className={`bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 ${className}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertCircle size={20} className="text-blue-600 dark:text-blue-400" />
            <div>
              <h4 className="font-medium text-blue-900 dark:text-blue-100">
                {t('hash.verifyIntegrity')}
              </h4>
              <p className="text-sm text-blue-700 dark:text-blue-300">
                {t('hash.uploadToCompare')}
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsExpanded(true)}
            className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors"
          >
            {t('hash.compareFile')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-6 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
          {t('hash.hashComparison')}
        </h4>
        <button
          onClick={() => setIsExpanded(false)}
          className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
        >
          <X size={20} />
        </button>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {t('hash.expectedHash')}:
        </label>
        <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded border font-mono text-sm break-all">
          {expectedHash}
        </div>
      </div>

      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          dragOver 
            ? 'border-blue-400 bg-blue-50 dark:bg-blue-900/20' 
            : 'border-gray-300 dark:border-gray-600'
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        {isHashing ? (
          <div className="space-y-4">
            <LoadingSpinner size="md" />
            <p className="text-gray-600 dark:text-gray-400">
              {t('hash.calculating')}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <Upload size={48} className="mx-auto text-gray-400" />
            <div>
              <p className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                {t('hash.dropFile')}
              </p>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                {t('hash.dragOrClick')}
              </p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700 transition-colors"
              >
                {t('hash.selectFile')}
              </button>
            </div>
          </div>
        )}
      </div>

      {comparisonResult && (
        <div className="mt-6 p-4 border rounded-lg">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0 mt-1">
              {comparisonResult.match ? (
                <Check size={20} className="text-green-600" />
              ) : (
                <X size={20} className="text-red-600" />
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <FileText size={16} className="text-gray-500" />
                <span className="font-medium text-gray-900 dark:text-white">
                  {comparisonResult.filename}
                </span>
              </div>
              
              <div className={`p-3 rounded text-sm ${
                comparisonResult.match 
                  ? 'bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-200' 
                  : 'bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-200'
              }`}>
                <div className="font-medium mb-1">
                  {comparisonResult.match ? t('hash.hashMatches') : t('hash.hashMismatch')}
                </div>
                <div className="font-mono text-xs break-all">
                  {comparisonResult.hash}
                </div>
              </div>

              {!comparisonResult.match && (
                <div className="mt-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded text-sm">
                  <div className="flex items-start space-x-2">
                    <AlertCircle size={16} className="text-yellow-600 dark:text-yellow-400 mt-0.5" />
                    <div>
                      <div className="font-medium text-yellow-800 dark:text-yellow-200 mb-1">
                        {t('hash.integrityWarning')}
                      </div>
                      <p className="text-yellow-700 dark:text-yellow-300">
                        {t('hash.integrityAdvice')}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        onChange={handleFileInputChange}
        accept="*/*"
      />
    </div>
  );
}