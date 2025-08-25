# Evidence Notarization System

A complete frontend application for creating, managing, and verifying digital evidence certificates using SHA-256 cryptographic hashing.

## Features

- **File Upload & Certification**: Drag & drop interface with real-time hash calculation using Web Workers
- **Digital Evidence Certificates**: Create tamper-proof certificates with QR codes for verification
- **Evidence History**: Searchable and filterable list of all certified evidence
- **Verification System**: Verify evidence integrity using certificate ID or hash
- **Export Capabilities**: Export evidence history to CSV format
- **Print-Friendly Certificates**: Professional certificate layout optimized for printing
- **Multilingual Support**: Available in Spanish and English
- **Dark/Light Mode**: Responsive design with theme persistence
- **Accessibility**: WCAG compliant with screen reader support

## Technology Stack

- **Frontend**: React 18, TypeScript, Vite
- **Routing**: React Router DOM
- **Forms & Validation**: React Hook Form + Zod
- **Styling**: Tailwind CSS with dark mode support
- **API Mocking**: Mock Service Worker (MSW)
- **Internationalization**: react-i18next
- **Testing**: Vitest (unit) + Playwright (E2E)
- **Hash Calculation**: Web Workers for non-blocking SHA-256 computation

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The application will be available at `http://localhost:5173`.

### Mock Service Worker

The application uses MSW to simulate a backend API. The mock server automatically starts when you run the development server and provides:

- Evidence registration and storage
- Search and pagination
- Verification by ID or hash
- Simulated network latency and occasional failures

### Building for Production

```bash
npm run build
```

### Testing

Run unit tests:
```bash
npm run test
```

Run E2E tests (requires dev server to be running):
```bash
npm run test:e2e
```

## Usage Guide

### 1. Creating Evidence Certificates

1. Navigate to "New Evidence" or go to `/evidence/new`
2. Drag & drop a file or click to select (supports PDF, PNG, JPEG up to 20MB)
3. Wait for SHA-256 hash calculation to complete
4. Fill optional metadata (title, tag, notes)
5. Click "Certify Evidence" to create the certificate
6. You'll be redirected to the certificate detail page

### 2. Viewing Evidence History

1. Go to "History" or `/evidence/history`
2. Search by ID, hash, filename, or tag
3. Click the eye icon to view certificate details
4. Click the printer icon for print-friendly view
5. Export filtered results to CSV using the "Export CSV" button

### 3. Verifying Evidence

1. Go to "Verify" or `/verify`
2. Enter either:
   - A certificate ID (e.g., `sample-1`)
   - A complete SHA-256 hash (64 characters)
3. Click "Verify" to check authenticity
4. View verification results and access full certificate if found

### 4. Certificate Features

- **QR Codes**: Each certificate includes a QR code linking to its verification URL
- **Copy Functions**: Easy copying of IDs, hashes, and verification URLs
- **Print Layout**: Professional print-friendly certificate format
- **Share Options**: Share verification URLs via Web Share API or clipboard

## Architecture

### File Organization

- `/src/app/` - Application setup, routing, and providers
- `/src/components/` - Reusable UI components
- `/src/features/evidence/` - Evidence-specific components, hooks, and services
- `/src/lib/` - Shared utilities (storage, accessibility, time formatting)
- `/src/locales/` - Translation files
- `/src/mocks/` - MSW handlers and mock data
- `/src/workers/` - Web Worker for hash calculation

### Key Components

- **DropzoneUploader**: File upload with validation
- **HashPreview**: Real-time hash calculation progress
- **EvidenceTable**: Paginated evidence list with search
- **QRCard**: QR code generation for verification URLs
- **MetadataForm**: Evidence metadata input with validation

### Hash Calculation

The application calculates SHA-256 hashes entirely in the browser using:
- **Web Workers**: Prevents UI blocking during calculation
- **Chunked Reading**: Processes large files in 1MB chunks
- **Progress Tracking**: Real-time progress updates
- **Cancellation**: Ability to abort ongoing operations

## Accessibility Features

- **Keyboard Navigation**: Full keyboard accessibility
- **Screen Reader Support**: ARIA labels and live regions
- **Focus Management**: Proper focus trapping in modals
- **High Contrast**: Sufficient color contrast ratios
- **Responsive Design**: Works on all device sizes

## Browser Compatibility

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Security Considerations

- Hash calculation is performed entirely client-side
- No file content is transmitted to servers
- Evidence verification is based on cryptographic hashes
- QR codes use HTTPS URLs for verification

## Development Notes

### Hash Calculation Implementation

The SHA-256 hash calculation uses the Web Crypto API in a dedicated Web Worker:

```typescript
// Simplified example of hash calculation
const buffer = await file.arrayBuffer();
const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
const hashArray = new Uint8Array(hashBuffer);
const hashHex = Array.from(hashArray)
  .map(b => b.toString(16).padStart(2, '0'))
  .join('');
```

### Mock Data Structure

Evidence records follow this TypeScript interface:

```typescript
interface Evidence {
  id: string;        // Unique identifier
  hash: string;      // SHA-256 hash in hex format
  filename: string;  // Original filename
  size: number;      // File size in bytes
  mime: string;      // MIME type
  title?: string;    // Optional title
  tag?: string;      // Optional categorization tag
  note?: string;     // Optional notes
  createdAt: string; // ISO timestamp
}
```

### Internationalization

Add new translations in `/src/locales/[lang]/common.json` and update the language configuration in `I18nProvider.tsx`.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Add tests for new functionality
4. Ensure all tests pass
5. Submit a pull request

## License

MIT License - see LICENSE file for details.