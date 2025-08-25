import { test, expect } from '@playwright/test';

test.describe('Evidence Certification Flow', () => {
  test('should upload file, calculate hash, and create certificate', async ({ page }) => {
    await page.goto('/evidence/new');
    
    // Check page title
    await expect(page.getByRole('heading', { name: /upload and certify evidence/i })).toBeVisible();
    
    // Create a test file
    const testFile = Buffer.from('test file content for hashing');
    
    // Upload file
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles({
      name: 'test-document.pdf',
      mimeType: 'application/pdf',
      buffer: testFile,
    });
    
    // Wait for file to be selected and hash calculation to complete
    await expect(page.getByText('test-document.pdf')).toBeVisible();
    await expect(page.getByText(/hash calculated/i)).toBeVisible({ timeout: 10000 });
    
    // Fill metadata form
    await page.getByPlaceholder(/optional title/i).fill('Test Document');
    await page.getByPlaceholder(/categorization tag/i).fill('test');
    await page.getByPlaceholder(/additional notes/i).fill('This is a test document for E2E testing');
    
    // Submit certification
    await page.getByRole('button', { name: /certify evidence/i }).click();
    
    // Should redirect to evidence detail page
    await expect(page).toHaveURL(/\/evidence\/[a-zA-Z0-9-]+$/);
    await expect(page.getByText(/evidence certificate/i)).toBeVisible();
    await expect(page.getByText('test-document.pdf')).toBeVisible();
    await expect(page.getByText('Test Document')).toBeVisible();
  });

  test('should detect duplicate files', async ({ page }) => {
    // First, create an evidence
    await page.goto('/evidence/new');
    
    const testFile = Buffer.from('duplicate test content');
    
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles({
      name: 'duplicate-test.pdf',
      mimeType: 'application/pdf',
      buffer: testFile,
    });
    
    await expect(page.getByText(/hash calculated/i)).toBeVisible({ timeout: 10000 });
    
    await page.getByRole('button', { name: /certify evidence/i }).click();
    await expect(page).toHaveURL(/\/evidence\/[a-zA-Z0-9-]+$/);
    
    // Try to upload the same file again
    await page.goto('/evidence/new');
    
    await fileInput.setInputFiles({
      name: 'duplicate-test-2.pdf',
      mimeType: 'application/pdf',
      buffer: testFile,
    });
    
    await expect(page.getByText(/hash calculated/i)).toBeVisible({ timeout: 10000 });
    
    await page.getByRole('button', { name: /certify evidence/i }).click();
    
    // Should show duplicate detection
    await expect(page.getByText(/duplicate detected/i)).toBeVisible();
  });

  test('should verify evidence by hash', async ({ page }) => {
    await page.goto('/verify');
    
    // Use the hash from sample data
    const testHash = 'a1b2c3d4e5f6789012345678901234567890123456789012345678901234567890';
    
    await page.getByPlaceholder(/certificate id or sha-256 hash/i).fill(testHash);
    await page.getByRole('button', { name: /verify/i }).click();
    
    await expect(page.getByText(/verification successful/i)).toBeVisible();
    await expect(page.getByText(/evidence found/i)).toBeVisible();
  });

  test('should verify evidence by ID', async ({ page }) => {
    await page.goto('/verify');
    
    // Use ID from sample data
    const testId = 'sample-1';
    
    await page.getByPlaceholder(/certificate id or sha-256 hash/i).fill(testId);
    await page.getByRole('button', { name: /verify/i }).click();
    
    await expect(page.getByText(/verification successful/i)).toBeVisible();
    await expect(page.getByText(/evidence found/i)).toBeVisible();
  });

  test('should show mismatch for non-existent evidence', async ({ page }) => {
    await page.goto('/verify');
    
    const nonExistentHash = '0000000000000000000000000000000000000000000000000000000000000000';
    
    await page.getByPlaceholder(/certificate id or sha-256 hash/i).fill(nonExistentHash);
    await page.getByRole('button', { name: /verify/i }).click();
    
    await expect(page.getByText(/no match found/i)).toBeVisible();
  });

  test('should open print dialog from detail page', async ({ page }) => {
    await page.goto('/evidence/sample-1');
    
    // Mock the print dialog
    let printDialogOpened = false;
    await page.exposeFunction('mockPrint', () => {
      printDialogOpened = true;
    });
    
    await page.addInitScript(() => {
      window.print = () => {
        (window as any).mockPrint();
      };
    });
    
    await page.getByRole('button', { name: /print/i }).click();
    
    // Check if print was called (in real browser this would open print dialog)
    expect(printDialogOpened).toBe(true);
  });
});