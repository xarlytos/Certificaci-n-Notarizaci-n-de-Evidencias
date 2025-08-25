import { useState, useRef } from 'react';
import { Download, FileText, Image, Code } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Evidence } from '@/types';
import QRCode from 'qrcode';
import { formatDate } from '@/lib/time';
import { useToast } from './Toast';

interface ExportButtonProps {
  evidence: Evidence;
  verifyUrl: string;
  className?: string;
}

export function ExportButton({ evidence, verifyUrl, className = '' }: ExportButtonProps) {
  const { t, i18n } = useTranslation();
  const { addToast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const exportFormats = [
    { id: 'pdf', label: 'PDF Certificate', icon: FileText },
    { id: 'png', label: 'PNG Image', icon: Image },
    { id: 'json', label: 'JSON Data', icon: Code },
  ];

  const handleExport = async (format: string) => {
    setIsExporting(true);
    setIsOpen(false);

    try {
      switch (format) {
        case 'pdf':
          await exportAsPDF();
          break;
        case 'png':
          await exportAsPNG();
          break;
        case 'json':
          await exportAsJSON();
          break;
      }

      addToast({
        type: 'success',
        title: t('export.success'),
        message: t('export.downloadStarted'),
        duration: 3000
      });
    } catch (error) {
      console.error('Export failed:', error);
      addToast({
        type: 'error',
        title: t('export.failed'),
        message: t('export.errorMessage'),
        duration: 4000
      });
    } finally {
      setIsExporting(false);
    }
  };

  const exportAsPDF = async () => {
    const qrDataUrl = await QRCode.toDataURL(verifyUrl, { width: 200 });
    
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Evidence Certificate - ${evidence.filename}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 40px; color: #333; }
          .header { text-align: center; margin-bottom: 40px; border-bottom: 2px solid #0066cc; padding-bottom: 20px; }
          .title { font-size: 28px; font-weight: bold; margin-bottom: 10px; }
          .subtitle { color: #666; margin-bottom: 20px; }
          .content { display: flex; gap: 40px; margin-bottom: 40px; }
          .details { flex: 1; }
          .qr-section { flex: 0 0 200px; text-align: center; }
          .field { margin-bottom: 15px; }
          .label { font-weight: bold; color: #555; }
          .value { margin-top: 5px; padding: 8px; background: #f5f5f5; border-radius: 4px; }
          .hash { font-family: monospace; word-break: break-all; }
          .footer { text-align: center; font-size: 12px; color: #999; border-top: 1px solid #ddd; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="title">Digital Evidence Certificate</div>
          <div class="subtitle">Blockchain-Verified Authenticity Certificate</div>
        </div>
        
        <div class="content">
          <div class="details">
            <div class="field">
              <div class="label">Certificate ID:</div>
              <div class="value">${evidence.id}</div>
            </div>
            
            <div class="field">
              <div class="label">Filename:</div>
              <div class="value">${evidence.filename}</div>
            </div>
            
            <div class="field">
              <div class="label">File Size:</div>
              <div class="value">${formatFileSize(evidence.size)}</div>
            </div>
            
            <div class="field">
              <div class="label">Creation Date:</div>
              <div class="value">${formatDate(evidence.createdAt, i18n.language as 'es' | 'en')}</div>
            </div>
            
            ${evidence.title ? `
            <div class="field">
              <div class="label">Title:</div>
              <div class="value">${evidence.title}</div>
            </div>
            ` : ''}
            
            ${evidence.tag ? `
            <div class="field">
              <div class="label">Tag:</div>
              <div class="value">${evidence.tag}</div>
            </div>
            ` : ''}
            
            <div class="field">
              <div class="label">SHA256 Hash:</div>
              <div class="value hash">${evidence.hash}</div>
            </div>
            
            ${evidence.note ? `
            <div class="field">
              <div class="label">Note:</div>
              <div class="value">${evidence.note.replace(/\n/g, '<br>')}</div>
            </div>
            ` : ''}
          </div>
          
          <div class="qr-section">
            <img src="${qrDataUrl}" alt="QR Code" style="width: 180px; height: 180px;">
            <div style="margin-top: 10px; font-size: 12px; color: #666;">
              Scan to verify
            </div>
          </div>
        </div>
        
        <div class="footer">
          <p>This certificate verifies the authenticity and integrity of the digital evidence.</p>
          <p>Verification URL: ${verifyUrl}</p>
          <p>Generated on ${new Date().toLocaleString()}</p>
        </div>
      </body>
      </html>
    `;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `evidence-certificate-${evidence.id}.html`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const exportAsPNG = async () => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 800;
    canvas.height = 1000;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#333333';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Digital Evidence Certificate', canvas.width / 2, 60);

    const qrDataUrl = await QRCode.toDataURL(verifyUrl, { width: 150 });
    const qrImg = new Image();
    
    return new Promise<void>((resolve) => {
      qrImg.onload = () => {
        ctx.drawImage(qrImg, canvas.width - 180, 100, 150, 150);

        ctx.font = '16px Arial';
        ctx.textAlign = 'left';
        ctx.fillStyle = '#333333';

        let y = 120;
        const leftMargin = 40;
        const lineHeight = 25;

        const fields = [
          ['Certificate ID:', evidence.id],
          ['Filename:', evidence.filename],
          ['Size:', formatFileSize(evidence.size)],
          ['Date:', formatDate(evidence.createdAt, i18n.language as 'es' | 'en')],
          ...(evidence.title ? [['Title:', evidence.title]] : []),
          ...(evidence.tag ? [['Tag:', evidence.tag]] : []),
        ];

        fields.forEach(([label, value]) => {
          ctx.fillStyle = '#666666';
          ctx.fillText(label, leftMargin, y);
          ctx.fillStyle = '#333333';
          ctx.fillText(value, leftMargin + 120, y);
          y += lineHeight;
        });

        y += 20;
        ctx.fillStyle = '#666666';
        ctx.fillText('SHA256 Hash:', leftMargin, y);
        y += lineHeight;
        ctx.fillStyle = '#333333';
        ctx.font = '12px monospace';
        
        const hashLines = evidence.hash.match(/.{1,50}/g) || [];
        hashLines.forEach(line => {
          ctx.fillText(line, leftMargin, y);
          y += 18;
        });

        if (evidence.note) {
          y += 20;
          ctx.font = '16px Arial';
          ctx.fillStyle = '#666666';
          ctx.fillText('Note:', leftMargin, y);
          y += lineHeight;
          ctx.fillStyle = '#333333';
          ctx.font = '14px Arial';
          
          const noteLines = evidence.note.split('\n');
          noteLines.forEach(line => {
            const words = line.split(' ');
            let currentLine = '';
            words.forEach(word => {
              const testLine = currentLine + word + ' ';
              if (ctx.measureText(testLine).width > canvas.width - 80) {
                ctx.fillText(currentLine, leftMargin, y);
                y += 20;
                currentLine = word + ' ';
              } else {
                currentLine = testLine;
              }
            });
            if (currentLine) {
              ctx.fillText(currentLine, leftMargin, y);
              y += 20;
            }
          });
        }

        const link = document.createElement('a');
        link.download = `evidence-certificate-${evidence.id}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
        
        resolve();
      };
      qrImg.src = qrDataUrl;
    });
  };

  const exportAsJSON = () => {
    const data = {
      certificate: {
        id: evidence.id,
        filename: evidence.filename,
        size: evidence.size,
        hash: evidence.hash,
        title: evidence.title,
        tag: evidence.tag,
        note: evidence.note,
        createdAt: evidence.createdAt,
        verificationUrl: verifyUrl,
      },
      metadata: {
        exportedAt: new Date().toISOString(),
        format: 'json',
        version: '1.0'
      }
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `evidence-${evidence.id}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={isExporting}
        className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        aria-haspopup="menu"
        aria-expanded={isOpen}
      >
        <Download size={16} />
        <span>{isExporting ? t('export.exporting') : t('export.export')}</span>
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 z-20">
            {exportFormats.map((format) => {
              const Icon = format.icon;
              return (
                <button
                  key={format.id}
                  onClick={() => handleExport(format.id)}
                  className="flex items-center space-x-2 w-full px-4 py-2 text-left text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 first:rounded-t-md last:rounded-b-md"
                >
                  <Icon size={16} />
                  <span>{format.label}</span>
                </button>
              );
            })}
          </div>
        </>
      )}

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}