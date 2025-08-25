import { useEffect, useRef } from 'react';
import { X, Download, ZoomIn, ZoomOut } from 'lucide-react';
import { useState } from 'react';
import QRCode from 'qrcode';

interface QRZoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  url: string;
  evidenceId?: string;
}

export function QRZoomModal({ isOpen, onClose, url, evidenceId }: QRZoomModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [scale, setScale] = useState(1);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (isOpen) {
      generateQR();
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, url]);

  const generateQR = async () => {
    try {
      const dataUrl = await QRCode.toDataURL(url, {
        width: 512,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
      });
      setQrDataUrl(dataUrl);
    } catch (error) {
      console.error('Error generating QR code:', error);
    }
  };

  const handleDownload = async () => {
    if (!canvasRef.current || !qrDataUrl) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      canvas.width = 1024;
      canvas.height = 1024;
      
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      
      const link = document.createElement('a');
      link.download = `qr-code-${evidenceId || 'evidence'}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    img.src = qrDataUrl;
  };

  const handleZoomIn = () => {
    setScale(prev => Math.min(prev + 0.25, 3));
  };

  const handleZoomOut = () => {
    setScale(prev => Math.max(prev - 0.25, 0.5));
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    }
  };

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
    >
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-2xl max-h-[90vh] overflow-auto relative">
        <div className="flex items-center justify-between mb-4">
          <h2 id="qr-modal-title" className="text-xl font-semibold text-gray-900 dark:text-white">
            QR Code - Evidence Verification
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-md"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <div className="text-center mb-4">
          <div 
            className="inline-block border-2 border-gray-200 dark:border-gray-600 rounded-lg p-4 bg-white"
            style={{ transform: `scale(${scale})`, transformOrigin: 'center' }}
          >
            {qrDataUrl && (
              <img 
                src={qrDataUrl} 
                alt="QR Code for evidence verification" 
                className="block"
                style={{ width: '256px', height: '256px' }}
              />
            )}
          </div>
        </div>

        <div className="flex items-center justify-center space-x-2 mb-4">
          <button
            onClick={handleZoomOut}
            disabled={scale <= 0.5}
            className="p-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Zoom out"
          >
            <ZoomOut size={16} />
          </button>
          <span className="text-sm text-gray-600 dark:text-gray-400 min-w-[4rem] text-center">
            {Math.round(scale * 100)}%
          </span>
          <button
            onClick={handleZoomIn}
            disabled={scale >= 3}
            className="p-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Zoom in"
          >
            <ZoomIn size={16} />
          </button>
        </div>

        <div className="text-center mb-4">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
            Scan this QR code to verify the evidence
          </p>
          <code className="text-xs text-gray-500 dark:text-gray-500 break-all bg-gray-100 dark:bg-gray-700 p-2 rounded">
            {url}
          </code>
        </div>

        <div className="flex justify-center">
          <button
            onClick={handleDownload}
            className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
          >
            <Download size={16} />
            <span>Download QR Code</span>
          </button>
        </div>

        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  );
}