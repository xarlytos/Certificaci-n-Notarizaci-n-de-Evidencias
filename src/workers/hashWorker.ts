/// <reference lib="webworker" />

interface HashMessage {
  type: 'hash';
  file: File;
  chunkSize?: number;
}

interface ProgressMessage {
  type: 'progress';
  loaded: number;
  total: number;
  percentage: number;
}

interface ResultMessage {
  type: 'result';
  hash: string;
}

interface ErrorMessage {
  type: 'error';
  error: string;
}

type WorkerMessage = ProgressMessage | ResultMessage | ErrorMessage;

let abortController: AbortController | null = null;

self.addEventListener('message', async (event: MessageEvent<HashMessage>) => {
  const { type, file, chunkSize = 1024 * 1024 } = event.data; // 1MB chunks

  if (type === 'hash') {
    // Abort any ongoing operation
    if (abortController) {
      abortController.abort();
    }
    
    abortController = new AbortController();
    
    try {
      const hash = await calculateFileHash(file, chunkSize, abortController.signal);
      
      if (!abortController.signal.aborted) {
        const result: ResultMessage = {
          type: 'result',
          hash,
        };
        self.postMessage(result);
      }
    } catch (error) {
      if (!abortController.signal.aborted) {
        const errorMessage: ErrorMessage = {
          type: 'error',
          error: error instanceof Error ? error.message : 'Unknown error',
        };
        self.postMessage(errorMessage);
      }
    }
  }
});

async function calculateFileHash(
  file: File,
  chunkSize: number,
  signal: AbortSignal
): Promise<string> {
  const crypto = self.crypto;
  
  // Eliminar la creación innecesaria de la clave HMAC
  // const hasher = await crypto.subtle.importKey(...)
  
  // For SHA-256, we need to use a different approach since Web Crypto API
  // doesn't support streaming directly. We'll read chunks and hash them.
  const reader = new FileReader();
  const totalSize = file.size;
  let offset = 0;
  const chunks: ArrayBuffer[] = [];

  while (offset < totalSize) {
    if (signal.aborted) {
      throw new Error('Operation aborted');
    }

    const chunk = file.slice(offset, offset + chunkSize);
    const buffer = await readChunkAsArrayBuffer(chunk, reader);
    chunks.push(buffer);

    offset += chunkSize;
    const loaded = Math.min(offset, totalSize);
    const percentage = Math.round((loaded / totalSize) * 100);

    const progress: ProgressMessage = {
      type: 'progress',
      loaded,
      total: totalSize,
      percentage,
    };
    self.postMessage(progress);

    // Allow for cancellation between chunks
    await new Promise(resolve => setTimeout(resolve, 0));
  }

  // Combine all chunks into a single buffer
  const totalLength = chunks.reduce((sum, chunk) => sum + chunk.byteLength, 0);
  const combined = new Uint8Array(totalLength);
  let position = 0;
  
  for (const chunk of chunks) {
    combined.set(new Uint8Array(chunk), position);
    position += chunk.byteLength;
  }

  // Calculate final hash
  const hashBuffer = await crypto.subtle.digest('SHA-256', combined);
  const hashArray = new Uint8Array(hashBuffer);
  const hashHex = Array.from(hashArray)
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');

  return hashHex;
}

function readChunkAsArrayBuffer(chunk: Blob, reader: FileReader): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(chunk);
  });
}

export {};