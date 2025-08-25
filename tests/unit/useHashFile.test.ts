import { describe, test, expect, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useHashFile } from '@/features/evidence/hooks/useHashFile';

// Mock Worker
class MockWorker {
  onmessage: ((event: MessageEvent) => void) | null = null;
  
  postMessage(message: any) {
    // Simulate immediate progress and result
    setTimeout(() => {
      if (this.onmessage) {
        this.onmessage({
          data: { type: 'progress', loaded: 50, total: 100, percentage: 50 }
        } as MessageEvent);
        
        setTimeout(() => {
          if (this.onmessage) {
            this.onmessage({
              data: { 
                type: 'result', 
                hash: 'abcd1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcd'
              }
            } as MessageEvent);
          }
        }, 100);
      }
    }, 50);
  }
  
  terminate() {}
}

// Mock the Worker constructor
global.Worker = MockWorker as any;

describe('useHashFile', () => {
  let cleanup: (() => void)[] = [];
  
  afterEach(() => {
    cleanup.forEach(fn => fn());
    cleanup = [];
  });

  test('should initialize with idle state', () => {
    const { result } = renderHook(() => useHashFile());
    
    expect(result.current.isHashing).toBe(false);
    expect(result.current.progress).toBe(null);
    expect(result.current.result).toBe(null);
    expect(result.current.error).toBe(null);
  });

  test('should handle file hashing with progress', async () => {
    const { result } = renderHook(() => useHashFile());
    
    const testFile = new File(['test content'], 'test.txt', { type: 'text/plain' });
    
    act(() => {
      result.current.hashFile(testFile);
    });
    
    expect(result.current.isHashing).toBe(true);
    
    // Wait for progress
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 100));
    });
    
    expect(result.current.progress?.percentage).toBe(50);
    
    // Wait for completion
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 200));
    });
    
    expect(result.current.isHashing).toBe(false);
    expect(result.current.result).not.toBe(null);
    expect(result.current.result?.filename).toBe('test.txt');
    expect(result.current.result?.hash).toBe('abcd1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcd');
  });

  test('should reset state', () => {
    const { result } = renderHook(() => useHashFile());
    
    const testFile = new File(['test'], 'test.txt', { type: 'text/plain' });
    
    act(() => {
      result.current.hashFile(testFile);
    });
    
    expect(result.current.isHashing).toBe(true);
    
    act(() => {
      result.current.reset();
    });
    
    expect(result.current.isHashing).toBe(false);
    expect(result.current.progress).toBe(null);
    expect(result.current.result).toBe(null);
    expect(result.current.error).toBe(null);
  });
});