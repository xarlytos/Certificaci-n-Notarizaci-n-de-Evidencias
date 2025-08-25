import { Evidence } from '@/types';

export const evidenceDatabase = new Map<string, Evidence>();
export const hashIndex = new Map<string, string>(); // hash -> id mapping

// Sample data for development
const sampleEvidence: Evidence[] = [
  {
    id: 'sample-1',
    hash: 'a1b2c3d4e5f6789012345678901234567890123456789012345678901234567890',
    filename: 'contract.pdf',
    size: 1024000,
    mime: 'application/pdf',
    title: 'Contract Agreement',
    tag: 'legal',
    note: 'Important contract document',
    createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
  },
  {
    id: 'sample-2',
    hash: 'b2c3d4e5f6789012345678901234567890123456789012345678901234567890a1',
    filename: 'invoice.pdf',
    size: 512000,
    mime: 'application/pdf',
    title: 'Invoice #12345',
    tag: 'finance',
    createdAt: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
  },
];

// Initialize with sample data
sampleEvidence.forEach(evidence => {
  evidenceDatabase.set(evidence.id, evidence);
  hashIndex.set(evidence.hash, evidence.id);
});