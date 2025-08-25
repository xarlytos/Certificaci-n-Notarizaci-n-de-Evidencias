import React, { useState } from 'react';
import { X, Hash, Download, Tag, Clock, FileText, Shield, Eye, Copy } from 'lucide-react';
import { Evidence } from '@/types';

interface EvidencePreviewProps {
  evidence: Evidence;
  onClose: () => void;
  onVerifyHash: () => Promise<boolean>;
}

export function EvidencePreview({ evidence, onClose, onVerifyHash }: EvidencePreviewProps) {
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<boolean | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleVerifyHash = async () => {
    setIsVerifying(true);
    try {
      const result = await onVerifyHash();
      setVerificationResult(result);
    } catch (error) {
      setVerificationResult(false);
    } finally {
      setIsVerifying(false);
    }
  };

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (timestamp: string) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZoneName: 'short'
    }).format(new Date(timestamp));
  };

  const getValidationStatusColor = (status: string) => {
    switch (status) {
      case 'verified':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'pending':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'failed':
        return 'text-red-600 bg-red-50 border-red-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <Eye className="h-6 w-6 text-primary-600" />
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Evidence Preview
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {evidence.filename}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white flex items-center gap-2">
                <FileText className="h-5 w-5" />
                File Information
              </h3>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Filename:</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-mono text-gray-900 dark:text-white">
                      {evidence.filename}
                    </span>
                    <button
                      onClick={() => copyToClipboard(evidence.filename, 'filename')}
                      className="p-1 text-gray-400 hover:text-gray-600 rounded transition-colors"
                    >
                      <Copy className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Size:</span>
                  <span className="text-sm text-gray-900 dark:text-white">
                    {formatBytes(evidence.size)}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Created:</span>
                  <span className="text-sm text-gray-900 dark:text-white">
                    {formatDate(evidence.timestamp)}
                  </span>
                </div>

                {evidence.tag && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Tag:</span>
                    <div className="flex items-center gap-2">
                      <Tag className="h-3 w-3 text-gray-400" />
                      <span className="text-sm text-gray-900 dark:text-white">
                        {evidence.tag}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Security Information
              </h3>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Evidence ID:</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-mono text-gray-900 dark:text-white">
                      {evidence.id.substring(0, 12)}...
                    </span>
                    <button
                      onClick={() => copyToClipboard(evidence.id, 'id')}
                      className="p-1 text-gray-400 hover:text-gray-600 rounded transition-colors"
                    >
                      <Copy className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                <div className="flex items-start justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Hash (SHA-256):</span>
                  <div className="flex items-center gap-2 max-w-xs">
                    <span className="text-sm font-mono text-gray-900 dark:text-white break-all">
                      {evidence.hash}
                    </span>
                    <button
                      onClick={() => copyToClipboard(evidence.hash, 'hash')}
                      className="p-1 text-gray-400 hover:text-gray-600 rounded transition-colors"
                    >
                      <Copy className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Validation Status:</span>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${
                    getValidationStatusColor((evidence as any).validationStatus || 'pending')
                  }`}>
                    {(evidence as any).validationStatus || 'pending'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Hash Verification */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                  Hash Verification
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Verify the integrity of this evidence file
                </p>
              </div>
              
              <button
                onClick={handleVerifyHash}
                disabled={isVerifying}
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors disabled:opacity-50"
              >
                <Hash className={`h-4 w-4 ${isVerifying ? 'animate-spin' : ''}`} />
                {isVerifying ? 'Verifying...' : 'Verify Hash'}
              </button>
            </div>
            
            {verificationResult !== null && (
              <div className={`mt-4 p-4 rounded-lg border ${
                verificationResult 
                  ? 'bg-green-50 border-green-200 text-green-800' 
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}>
                <div className="flex items-center gap-2">
                  {verificationResult ? (
                    <Shield className="h-5 w-5 text-green-600" />
                  ) : (
                    <Shield className="h-5 w-5 text-red-600" />
                  )}
                  <span className="font-medium">
                    {verificationResult ? 'Hash Verified' : 'Hash Verification Failed'}
                  </span>
                </div>
                <p className="mt-1 text-sm">
                  {verificationResult 
                    ? 'The file integrity has been confirmed. The evidence has not been tampered with.'
                    : 'The file hash does not match the stored hash. The evidence may have been modified.'
                  }
                </p>
              </div>
            )}
          </div>

          {/* File Preview */}
          {evidence.filename.match(/\.(jpg|jpeg|png|gif)$/i) && (
            <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                File Preview
              </h3>
              <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 text-center">
                <div className="text-gray-500 dark:text-gray-400">
                  <FileText className="h-12 w-12 mx-auto mb-2" />
                  <p>Image preview would be displayed here</p>
                  <p className="text-xs mt-1">Preview functionality requires file access</p>
                </div>
              </div>
            </div>
          )}

          {/* Chain of Custody */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Chain of Custody
            </h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                <Clock className="h-4 w-4 text-gray-400" />
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-900 dark:text-white">
                    Evidence Created
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {formatDate(evidence.timestamp)}
                  </div>
                </div>
                <div className="text-xs text-green-600 dark:text-green-400 font-medium">
                  VERIFIED
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
            <div className="flex items-center gap-3">
              <button
                onClick={() => {/* Implement download */}}
                className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors"
              >
                <Download className="h-4 w-4" />
                Download Evidence
              </button>
              
              <button
                onClick={() => {/* Implement export metadata */}}
                className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors"
              >
                <FileText className="h-4 w-4" />
                Export Metadata
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Copy notification */}
      {copiedField && (
        <div className="fixed bottom-4 right-4 bg-gray-900 text-white px-4 py-2 rounded-lg shadow-lg z-60">
          Copied {copiedField} to clipboard
        </div>
      )}
    </div>
  );
}