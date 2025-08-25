import { Evidence, VerifyResult, PaginatedResponse } from '@/types';

class EvidenceService {
  private baseUrl = '/api/evidence';

  async register(evidenceData: Omit<Evidence, 'id' | 'createdAt'>): Promise<Evidence> {
    const response = await fetch(`${this.baseUrl}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(evidenceData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to register evidence');
    }

    return response.json();
  }

  async getById(id: string): Promise<Evidence> {
    const response = await fetch(`${this.baseUrl}/${id}`);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch evidence');
    }

    return response.json();
  }

  async list(params: {
    q?: string;
    page?: number;
    pageSize?: number;
  } = {}): Promise<PaginatedResponse<Evidence>> {
    const searchParams = new URLSearchParams();
    
    if (params.q) searchParams.set('q', params.q);
    if (params.page) searchParams.set('page', params.page.toString());
    if (params.pageSize) searchParams.set('pageSize', params.pageSize.toString());

    const response = await fetch(`${this.baseUrl}?${searchParams}`);

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to fetch evidence list');
    }

    return response.json();
  }

  async verify(params: { id?: string; hash?: string }): Promise<VerifyResult> {
    const response = await fetch(`${this.baseUrl}/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to verify evidence');
    }

    return response.json();
  }
}

export const evidenceService = new EvidenceService();