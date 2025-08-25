import { Evidence } from '@/types';

// Enhanced CSV Export
export function exportEvidenceToCSV(evidences: Evidence[]) {
  if (evidences.length === 0) return;

  const headers = [
    'ID',
    'Filename',
    'Size (Bytes)',
    'Size (Formatted)',
    'Hash (SHA-256)',
    'Timestamp',
    'Formatted Date',
    'Tag',
    'Title',
    'Validation Status',
    'File Extension',
    'Chain of Custody'
  ];

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toISOString();
  };

  const rows = evidences.map(evidence => [
    evidence.id,
    evidence.filename,
    evidence.size.toString(),
    formatBytes(evidence.size),
    evidence.hash,
    evidence.timestamp,
    formatDate(evidence.timestamp),
    evidence.tag || '',
    evidence.title || '',
    (evidence as any).validationStatus || 'pending',
    evidence.filename.split('.').pop()?.toLowerCase() || '',
    'Created: ' + formatDate(evidence.timestamp) // Basic chain of custody
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => 
      row.map(field => 
        typeof field === 'string' && (field.includes(',') || field.includes('"') || field.includes('\n'))
          ? `"${field.replace(/"/g, '""')}"` 
          : field
      ).join(',')
    )
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `evidence-export-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}

// PDF Export
export async function exportEvidenceToPDF(evidences: Evidence[]) {
  if (evidences.length === 0) return;

  // This would typically use a library like jsPDF or PDFKit
  // For now, we'll create a simple HTML-based PDF export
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

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Evidence Report</title>
      <style>
        body { 
          font-family: Arial, sans-serif; 
          margin: 40px; 
          color: #333; 
        }
        .header { 
          text-align: center; 
          margin-bottom: 30px; 
          border-bottom: 2px solid #333; 
          padding-bottom: 20px; 
        }
        .summary { 
          background: #f5f5f5; 
          padding: 15px; 
          margin-bottom: 30px; 
          border-radius: 5px; 
        }
        table { 
          width: 100%; 
          border-collapse: collapse; 
          margin-bottom: 30px; 
        }
        th, td { 
          border: 1px solid #ddd; 
          padding: 8px; 
          text-align: left; 
        }
        th { 
          background-color: #f2f2f2; 
          font-weight: bold; 
        }
        .hash { 
          font-family: monospace; 
          font-size: 10px; 
          word-break: break-all; 
        }
        .tag { 
          background: #007bff; 
          color: white; 
          padding: 2px 6px; 
          border-radius: 3px; 
          font-size: 10px; 
        }
        .status-verified { 
          color: #28a745; 
          font-weight: bold; 
        }
        .status-pending { 
          color: #ffc107; 
          font-weight: bold; 
        }
        .status-failed { 
          color: #dc3545; 
          font-weight: bold; 
        }
        .footer { 
          margin-top: 50px; 
          text-align: center; 
          font-size: 12px; 
          color: #666; 
          border-top: 1px solid #ddd; 
          padding-top: 20px; 
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Digital Evidence Report</h1>
        <p>Generated on ${formatDate(new Date().toISOString())}</p>
      </div>

      <div class="summary">
        <h2>Summary</h2>
        <p><strong>Total Evidence Items:</strong> ${evidences.length}</p>
        <p><strong>Total Size:</strong> ${formatBytes(evidences.reduce((acc, e) => acc + e.size, 0))}</p>
        <p><strong>Date Range:</strong> ${formatDate(evidences[evidences.length - 1]?.timestamp)} to ${formatDate(evidences[0]?.timestamp)}</p>
      </div>

      <table>
        <thead>
          <tr>
            <th>Filename</th>
            <th>Size</th>
            <th>Date Created</th>
            <th>Hash (SHA-256)</th>
            <th>Status</th>
            <th>Tag</th>
          </tr>
        </thead>
        <tbody>
          ${evidences.map(evidence => `
            <tr>
              <td>${evidence.filename}</td>
              <td>${formatBytes(evidence.size)}</td>
              <td>${formatDate(evidence.timestamp)}</td>
              <td class="hash">${evidence.hash}</td>
              <td class="status-${(evidence as any).validationStatus || 'pending'}">
                ${((evidence as any).validationStatus || 'pending').toUpperCase()}
              </td>
              <td>
                ${evidence.tag ? `<span class="tag">${evidence.tag}</span>` : '-'}
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <div class="footer">
        <p>This report contains ${evidences.length} digital evidence items.</p>
        <p>All hash values are SHA-256 checksums for integrity verification.</p>
        <p>Generated by Digital Evidence Management System</p>
      </div>
    </body>
    </html>
  `;

  // Create a temporary window for printing
  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    
    // Wait for content to load, then print
    setTimeout(() => {
      printWindow.print();
    }, 500);
  } else {
    // Fallback: download as HTML file
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `evidence-report-${new Date().toISOString().split('T')[0]}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}

// JSON Export
export function exportEvidenceToJSON(evidences: Evidence[]) {
  if (evidences.length === 0) return;

  const exportData = {
    metadata: {
      exportDate: new Date().toISOString(),
      totalItems: evidences.length,
      totalSize: evidences.reduce((acc, e) => acc + e.size, 0),
      version: '1.0'
    },
    evidence: evidences.map(evidence => ({
      ...evidence,
      validationStatus: (evidence as any).validationStatus || 'pending',
      exportTimestamp: new Date().toISOString(),
      integrity: {
        hashAlgorithm: 'SHA-256',
        hashValue: evidence.hash,
        verified: (evidence as any).validationStatus === 'verified'
      }
    }))
  };

  const jsonContent = JSON.stringify(exportData, null, 2);
  const blob = new Blob([jsonContent], { type: 'application/json' });
  const link = document.createElement('a');
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `evidence-export-${new Date().toISOString().split('T')[0]}.json`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}

// XML Export
export function exportEvidenceToXML(evidences: Evidence[]) {
  if (evidences.length === 0) return;

  const escapeXml = (unsafe: string) => {
    return unsafe.replace(/[<>&'"]/g, (c) => {
      switch (c) {
        case '<': return '&lt;';
        case '>': return '&gt;';
        case '&': return '&amp;';
        case '\'': return '&apos;';
        case '"': return '&quot;';
        default: return c;
      }
    });
  };

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toISOString();
  };

  const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<EvidenceExport>
  <Metadata>
    <ExportDate>${formatDate(new Date().toISOString())}</ExportDate>
    <TotalItems>${evidences.length}</TotalItems>
    <TotalSize>${evidences.reduce((acc, e) => acc + e.size, 0)}</TotalSize>
    <Version>1.0</Version>
  </Metadata>
  <Evidence>
    ${evidences.map(evidence => `
    <Item>
      <ID>${escapeXml(evidence.id)}</ID>
      <Filename>${escapeXml(evidence.filename)}</Filename>
      <Size>${evidence.size}</Size>
      <Hash algorithm="SHA-256">${evidence.hash}</Hash>
      <Timestamp>${formatDate(evidence.timestamp)}</Timestamp>
      <Tag>${evidence.tag ? escapeXml(evidence.tag) : ''}</Tag>
      <Title>${evidence.title ? escapeXml(evidence.title) : ''}</Title>
      <ValidationStatus>${(evidence as any).validationStatus || 'pending'}</ValidationStatus>
      <ChainOfCustody>
        <Created>${formatDate(evidence.timestamp)}</Created>
      </ChainOfCustody>
    </Item>`).join('')}
  </Evidence>
</EvidenceExport>`;

  const blob = new Blob([xmlContent], { type: 'application/xml' });
  const link = document.createElement('a');
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `evidence-export-${new Date().toISOString().split('T')[0]}.xml`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}