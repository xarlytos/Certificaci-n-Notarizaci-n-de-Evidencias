import { Evidence } from '@/types';
import { formatDate } from '@/lib/time';
import { formatFileSize } from './file';

export function exportEvidenceToCSV(evidences: Evidence[], filename = 'evidence-export.csv'): void {
  if (evidences.length === 0) {
    return;
  }

  const headers = [
    'ID',
    'Hash',
    'Filename',
    'Size',
    'MIME Type',
    'Title',
    'Tag',
    'Note',
    'Created At'
  ];

  const rows = evidences.map(evidence => [
    evidence.id,
    evidence.hash,
    evidence.filename,
    formatFileSize(evidence.size),
    evidence.mime,
    evidence.title || '',
    evidence.tag || '',
    evidence.note || '',
    formatDate(evidence.createdAt, 'en') // Use English format for CSV
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(field => `"${field.toString().replace(/"/g, '""')}"`).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}