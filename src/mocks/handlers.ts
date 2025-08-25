import { http, HttpResponse } from 'msw';
import { nanoid } from 'nanoid';
import { evidenceDatabase, hashIndex } from './data';
import { Evidence, VerifyResult, PaginatedResponse } from '@/types';

// Simulate network delay
const delay = () => new Promise(resolve => 
  setTimeout(resolve, Math.random() * 300 + 200)
);

// Simulate random failures (5% chance)
const simulateFailure = () => Math.random() < 0.05;

export const handlers = [
  // Register new evidence
  http.post('/api/evidence/register', async ({ request }) => {
    await delay();
    
    if (simulateFailure()) {
      return HttpResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }

    const evidenceData = await request.json() as Omit<Evidence, 'id' | 'createdAt'>;
    
    // Check for duplicate hash
    if (hashIndex.has(evidenceData.hash)) {
      return HttpResponse.json(
        { 
          error: 'Duplicate hash detected',
          existingId: hashIndex.get(evidenceData.hash)
        },
        { status: 409 }
      );
    }

    const evidence: Evidence = {
      ...evidenceData,
      id: nanoid(),
      createdAt: new Date().toISOString(),
    };

    evidenceDatabase.set(evidence.id, evidence);
    hashIndex.set(evidence.hash, evidence.id);

    return HttpResponse.json(evidence);
  }),

  // Get evidence by ID
  http.get('/api/evidence/:id', async ({ params }) => {
    await delay();
    
    if (simulateFailure()) {
      return HttpResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }

    const { id } = params;
    const evidence = evidenceDatabase.get(id as string);

    if (!evidence) {
      return HttpResponse.json(
        { error: 'Evidence not found' },
        { status: 404 }
      );
    }

    return HttpResponse.json(evidence);
  }),

  // List evidence with search and pagination
  http.get('/api/evidence', async ({ request }) => {
    await delay();
    
    if (simulateFailure()) {
      return HttpResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }

    const url = new URL(request.url);
    const query = url.searchParams.get('q') || '';
    const page = parseInt(url.searchParams.get('page') || '1');
    const pageSize = parseInt(url.searchParams.get('pageSize') || '10');

    let evidences = Array.from(evidenceDatabase.values());

    // Apply search filter
    if (query) {
      const lowerQuery = query.toLowerCase();
      evidences = evidences.filter(evidence =>
        evidence.id.toLowerCase().includes(lowerQuery) ||
        evidence.hash.toLowerCase().includes(lowerQuery) ||
        evidence.filename.toLowerCase().includes(lowerQuery) ||
        evidence.tag?.toLowerCase().includes(lowerQuery) ||
        evidence.title?.toLowerCase().includes(lowerQuery)
      );
    }

    // Sort by creation date (newest first)
    evidences.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    // Apply pagination
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedData = evidences.slice(startIndex, endIndex);

    const response: PaginatedResponse<Evidence> = {
      data: paginatedData,
      total: evidences.length,
      page,
      pageSize,
    };

    return HttpResponse.json(response);
  }),

  // Verify evidence by ID or hash
  http.post('/api/evidence/verify', async ({ request }) => {
    await delay();
    
    if (simulateFailure()) {
      return HttpResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
    }

    const { id, hash } = await request.json() as { id?: string; hash?: string };

    if (!id && !hash) {
      return HttpResponse.json(
        { error: 'Either id or hash must be provided' },
        { status: 400 }
      );
    }

    let evidence: Evidence | undefined;

    if (id) {
      evidence = evidenceDatabase.get(id);
    } else if (hash) {
      const evidenceId = hashIndex.get(hash);
      if (evidenceId) {
        evidence = evidenceDatabase.get(evidenceId);
      }
    }

    const result: VerifyResult = evidence ? {
      match: true,
      id: evidence.id,
      createdAt: evidence.createdAt,
    } : {
      match: false,
      message: 'No matching evidence found',
    };

    return HttpResponse.json(result);
  }),
];