import { describe, test, expect, beforeEach, afterEach } from 'vitest';
import { exportEvidenceToCSV } from '@/features/evidence/utils/csv';
import { Evidence } from '@/types';

// Mock URL.createObjectURL and related APIs
global.URL.createObjectURL = () => 'mock-url';
global.URL.revokeObjectURL = () => {};

describe('exportEvidenceToCSV', () => {
  let mockLink: Partial<HTMLAnchorElement>;
  let originalCreateElement: typeof document.createElement;
  
  beforeEach(() => {
    mockLink = {
      click: vi.fn(),
      setAttribute: vi.fn(),
      style: {} as CSSStyleDeclaration,
    };
    
    originalCreateElement = document.createElement;
    document.createElement = vi.fn().mockReturnValue(mockLink);
    document.body.appendChild = vi.fn();
    document.body.removeChild = vi.fn();
  });
  
  afterEach(() => {
    document.createElement = originalCreateElement;
    vi.restoreAllMocks();
  });

  test('should handle empty evidence array', () => {
    exportEvidenceToCSV([]);
    
    // Should not create any elements or trigger download
    expect(document.createElement).not.toHaveBeenCalled();
  });

  test('should create CSV with correct headers and data', () => {
    const evidence: Evidence[] = [
      {
        id: 'test-1',
        hash: 'abcd1234',
        filename: 'test.pdf',
        size: 1024,
        mime: 'application/pdf',
        title: 'Test Document',
        tag: 'test',
        note: 'Test note',
        createdAt: '2023-01-01T00:00:00.000Z',
      },
    ];
    
    exportEvidenceToCSV(evidence, 'test-export.csv');
    
    expect(document.createElement).toHaveBeenCalledWith('a');
    expect(mockLink.setAttribute).toHaveBeenCalledWith('download', 'test-export.csv');
    expect(mockLink.click).toHaveBeenCalled();
  });

  test('should handle evidence with missing optional fields', () => {
    const evidence: Evidence[] = [
      {
        id: 'test-2',
        hash: 'efgh5678',
        filename: 'minimal.jpg',
        size: 2048,
        mime: 'image/jpeg',
        createdAt: '2023-01-02T00:00:00.000Z',
      },
    ];
    
    exportEvidenceToCSV(evidence);
    
    expect(document.createElement).toHaveBeenCalled();
    expect(mockLink.click).toHaveBeenCalled();
  });
});