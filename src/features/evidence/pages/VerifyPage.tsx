import { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { 
  Search, 
  ExternalLink,
  Shield,
  CheckCircle,
  XCircle,
  Clock,
  FileText,
  Hash,
  Fingerprint,
  AlertTriangle,
  Eye,
  Copy,
  ArrowRight,
  Loader2
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ResultBadge } from '@/components/ResultBadge';
import { evidenceService } from '../services/evidenceMock';
import { verifySchema, VerifyFormData } from '../schemas/evidence';
import { formatDate } from '@/lib/time';
import { VerifyResult } from '@/types';

export function VerifyPage() {
  const { t, i18n } = useTranslation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [inputType, setInputType] = useState<'hash' | 'id' | 'unknown'>('unknown');
  const [showCopySuccess, setShowCopySuccess] = useState(false);

  const initialValue = searchParams.get('id') || searchParams.get('hash') || '';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<VerifyFormData>({
    resolver: zodResolver(verifySchema),
    defaultValues: {
      input: initialValue,
    },
  });

  const detectInputType = (input: string) => {
    if (input.length === 64 && /^[a-fA-F0-9]+$/.test(input)) {
      return 'hash';
    } else if (input.length > 0) {
      return 'id';
    }
    return 'unknown';
  };

  const onSubmit = async (data: VerifyFormData) => {
    setIsLoading(true);
    setResult(null);
    
    const detectedType = detectInputType(data.input);
    setInputType(detectedType);

    try {
      // Determine if input is a hash (64 characters) or ID
      const isHash = detectedType === 'hash';
      const verifyData = isHash 
        ? { hash: data.input }
        : { id: data.input };

      const verifyResult = await evidenceService.verify(verifyData);
      setResult(verifyResult);
    } catch (error) {
      setResult({
        match: false,
        message: error instanceof Error ? error.message : 'Verification failed',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewCertificate = () => {
    if (result?.id) {
      navigate(`/evidence/${result.id}`);
    }
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setShowCopySuccess(true);
      setTimeout(() => setShowCopySuccess(false), 2000);
    } catch (error) {
      console.error('Failed to copy text:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-12 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 mb-6 bg-primary-100 dark:bg-primary-900 rounded-full">
            <Shield className="h-8 w-8 text-primary-600 dark:text-primary-400" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            {t('verify.title')}
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            {t('verify.subtitle')} Verify the authenticity and integrity of any digital evidence using either the evidence ID or SHA-256 hash.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-8 py-6">
                <div className="flex items-center gap-3">
                  <Search className="h-6 w-6 text-white" />
                  <h2 className="text-xl font-semibold text-white">
                    Verification Portal
                  </h2>
                </div>
                <p className="text-primary-100 mt-2">
                  Enter an evidence ID or SHA-256 hash to verify authenticity
                </p>
              </div>

              <div className="p-8">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  <div>
                    <label htmlFor="input" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                      Evidence ID or SHA-256 Hash
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        {inputType === 'hash' ? (
                          <Hash className="h-5 w-5 text-gray-400" />
                        ) : (
                          <Fingerprint className="h-5 w-5 text-gray-400" />
                        )}
                      </div>
                      <input
                        {...register('input')}
                        type="text"
                        id="input"
                        placeholder="Enter evidence ID (e.g., EV-2024-001234) or SHA-256 hash (64 characters)"
                        className="block w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        onChange={(e) => setInputType(detectInputType(e.target.value))}
                      />
                    </div>
                    {errors.input && (
                      <p className="mt-2 text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                        <AlertTriangle className="h-4 w-4" />
                        {errors.input.message}
                      </p>
                    )}
                    {inputType !== 'unknown' && (
                      <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 flex items-center gap-1">
                        {inputType === 'hash' ? (
                          <>
                            <Hash className="h-4 w-4" />
                            Detected: SHA-256 Hash
                          </>
                        ) : (
                          <>
                            <Fingerprint className="h-4 w-4" />
                            Detected: Evidence ID
                          </>
                        )}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      <>
                        <Search className="h-5 w-5" />
                        {t('verify.verifyButton')}
                      </>
                    )}
                  </button>
                </form>

                {result && (
                  <div className="mt-8 space-y-6">
                    <div className="text-center">
                      <div className={`inline-flex items-center gap-3 px-6 py-3 rounded-full border-2 ${
                        result.match 
                          ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-800 dark:text-green-200'
                          : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200'
                      }`}>
                        {result.match ? (
                          <CheckCircle className="h-6 w-6" />
                        ) : (
                          <XCircle className="h-6 w-6" />
                        )}
                        <span className="font-semibold text-lg">
                          {result.match ? 'Verification Successful' : 'Verification Failed'}
                        </span>
                      </div>
                    </div>

                    {result.match && result.id && result.createdAt && (
                      <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-6">
                        <div className="flex items-center gap-3 mb-4">
                          <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
                          <h3 className="text-xl font-semibold text-green-800 dark:text-green-200">
                            Evidence Verified
                          </h3>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                          <div className="space-y-3">
                            <div className="flex items-center gap-2">
                              <FileText className="h-5 w-5 text-green-600 dark:text-green-400" />
                              <span className="font-medium text-green-800 dark:text-green-200">Evidence ID:</span>
                            </div>
                            <div className="flex items-center gap-2 bg-white dark:bg-gray-800 rounded-lg p-3 border">
                              <code className="text-sm font-mono text-gray-900 dark:text-white flex-1">
                                {result.id}
                              </code>
                              <button
                                onClick={() => handleCopy(result.id!)}
                                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                              >
                                <Copy className="h-4 w-4 text-gray-500" />
                              </button>
                            </div>
                          </div>

                          <div className="space-y-3">
                            <div className="flex items-center gap-2">
                              <Clock className="h-5 w-5 text-green-600 dark:text-green-400" />
                              <span className="font-medium text-green-800 dark:text-green-200">Certified:</span>
                            </div>
                            <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border">
                              <span className="text-sm text-gray-900 dark:text-white">
                                {formatDate(result.createdAt, i18n.language as 'es' | 'en')}
                              </span>
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={handleViewCertificate}
                          className="w-full flex justify-center items-center gap-2 py-3 px-4 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors"
                        >
                          <Eye className="h-5 w-5" />
                          View Full Certificate
                          <ArrowRight className="h-5 w-5" />
                        </button>
                      </div>
                    )}

                    {!result.match && result.message && (
                      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6">
                        <div className="flex items-center gap-3 mb-4">
                          <XCircle className="h-6 w-6 text-red-600 dark:text-red-400" />
                          <h3 className="text-xl font-semibold text-red-800 dark:text-red-200">
                            Verification Failed
                          </h3>
                        </div>
                        <p className="text-red-700 dark:text-red-300 mb-4">
                          {result.message}
                        </p>
                        <div className="bg-red-100 dark:bg-red-900/40 rounded-lg p-4">
                          <h4 className="font-medium text-red-800 dark:text-red-200 mb-2">
                            What this means:
                          </h4>
                          <ul className="text-sm text-red-700 dark:text-red-300 space-y-1">
                            <li>• The evidence was not found in our database</li>
                            <li>• The hash or ID may be incorrect</li>
                            <li>• The evidence may not have been certified through this system</li>
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                How Verification Works
              </h3>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-blue-600 dark:text-blue-400 font-medium text-sm">1</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">Input Detection</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      System automatically detects if you've entered a hash or ID
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-blue-600 dark:text-blue-400 font-medium text-sm">2</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">Database Lookup</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Searches our secure evidence database for matching records
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-blue-600 dark:text-blue-400 font-medium text-sm">3</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">Verification Result</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Provides detailed results and access to full certificate
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-6 text-white">
              <h3 className="text-lg font-semibold mb-4">Security Features</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-green-400" />
                  <span className="text-sm">Cryptographic hash verification</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-green-400" />
                  <span className="text-sm">Immutable timestamp records</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-green-400" />
                  <span className="text-sm">Secure database lookup</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-green-400" />
                  <span className="text-sm">Real-time verification</span>
                </div>
              </div>
            </div>

            {showCopySuccess && (
              <div className="fixed bottom-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                Copied to clipboard!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}