export type NotarizationState = 'idle' | 'hashing' | 'ready' | 'submitting' | 'success' | 'error';

export interface Evidence {
  id: string;
  hash: string;      // sha256 hex
  filename: string;
  size: number;      // bytes
  mime: string;
  title?: string;
  tag?: string;
  note?: string;
  createdAt: string; // ISO
}

export interface VerifyResult {
  match: boolean;
  id?: string;
  createdAt?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface HashProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export interface HashResult {
  hash: string;
  filename: string;
  size: number;
  mime: string;
}

export interface VerificationHistory {
  id: string;
  evidenceId: string;
  timestamp: string;
  ipAddress?: string;
  userAgent?: string;
  location?: {
    country?: string;
    city?: string;
  };
}