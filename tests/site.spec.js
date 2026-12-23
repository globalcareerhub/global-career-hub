const { test, expect } = require('@playwright/test');
const { PDFDocument } = require('pdf-lib');

test('homepage exposes the new sections without changing its canonical URL', async ({ page }) => {
  await page.route('https://**/*', route => route.abort());
  await page.goto('/');
  await expect(page).toHaveTitle(/Global Career Hub/i);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://globalcareerhub.github.io/global-career-hub/');
  await expect(page.locator('a[href="free-tools.html"]').first()).toBeVisible();
  await expect(page.locator('a[href="global-arcade.html"]').first()).toBeVisible();
  await expect(page.locator('a[href="career-learning.html"]').first()).toBeVisible();
});

test('career learning quiz and workplace phrase controls work', async ({ page }) => {
  await page.goto('/career-learning.html');
  await expect(page.locator('#question')).toContainText('Question 1 of 5');
  await page.locator('#options button').first().click();
  await expect(page.locator('#quizFeedback')).not.toContainText('Select one answer');
  await page.locator('#next').click();
  await expect(page.locator('#question')).toContainText('Question 2 of 5');
  const firstPhrase = await page.locator('#phrase').innerText();
  await page.locator('#nextPhrase').click();
  await expect(page.locator('#phrase')).not.toHaveText(firstPhrase);
});

test('arcade games initialize and respond to touch-friendly controls', async ({ page }) => {
  await page.goto('/global-arcade.html');
  await expect(page.locator('#ludoTrack .step')).toHaveCount(21);
  await page.locator('#ludoRoll').click();
  await expect(page.locator('#ludoStatus')).not.toHaveText('Your turn. Roll the dice!');
  await expect(page.locator('#blockBoard .cell')).toHaveCount(64);
  await page.locator('#blockBoard .cell:not(.on)').first().click();
  await expect(page.locator('#blockStatus')).toContainText(/Nice move|line\(s\) cleared/);
  await page.locator('#runnerStart').click();
  await expect(page.locator('#runnerStatus')).toContainText('Score:');
  await page.locator('#raceStart').click();
  await expect(page.locator('#raceStatus')).toContainText('Distance:');
  await page.locator('#pool').click({ position: { x: 110, y: 110 } });
  await expect(page.locator('#poolStatus')).toContainText('Shot taken');
  await page.locator('#carrom').click({ position: { x: 210, y: 210 } });
  await expect(page.locator('#carromStatus')).toContainText('Shot taken');
});

test('free tools: CV check, letter, local tracker, photo, image editor and QR', async ({ page }) => {
  await page.goto('/free-tools.html');
  await page.locator('#cvText').fill('John Doe\nEmail john@example.com\nWork Experience 2021-2025\nEducation Diploma\nSkills maintenance HVAC safety'.repeat(8));
  await page.locator('#checkCv').click();
  await expect(page.locator('#cvResult')).toContainText('/100');
  await page.locator('#appName').fill('Test Candidate');
  await page.locator('#appRole').fill('Warehouse Associate');
  await page.locator('#appCompany').fill('Example Ltd');
  await page.locator('#makeEmail').click();
  await expect(page.locator('#letterOutput')).toContainText('Warehouse Associate');
  await page.locator('#trackRole').fill('Store Person');
  await page.locator('#trackCompany').fill('Example Ltd');
  await page.locator('#addApplication').click();
  await expect(page.locator('#applicationList')).toContainText('Store Person');
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jz9sAAAAASUVORK5CYII=', 'base64');
  await page.locator('#photoFile').setInputFiles({ name: 'tiny.png', mimeType: 'image/png', buffer: png });
  await expect(page.locator('#photoStatus')).toContainText('Photo loaded');
  await page.locator('#makePhoto').click();
  await expect(page.locator('#downloadPhoto')).toBeEnabled();
  await page.locator('#editImage').setInputFiles({ name: 'tiny.png', mimeType: 'image/png', buffer: png });
  await expect(page.locator('#downloadImage')).toBeEnabled();
  await page.locator('#applyImage').click();
  await page.locator('#qrText').fill('https://example.com');
  await page.locator('#makeQr').click();
  await expect(page.locator('#qrCanvas canvas')).toBeVisible({ timeout: 15000 });
  await expect(page.getByRole('button', { name: 'Download QR PNG' })).toBeVisible();
});

test('PDF merge and split create downloadable files', async ({ page }) => {
  await page.goto('/free-tools.html');
  const pdfA = await PDFDocument.create(); pdfA.addPage([200, 200]);
  const pdfB = await PDFDocument.create(); pdfB.addPage([300, 300]);
  const [a, b] = await Promise.all([pdfA.save(), pdfB.save()]);
  await page.locator('#pdfFiles').setInputFiles([
    { name: 'a.pdf', mimeType: 'application/pdf', buffer: Buffer.from(a) },
    { name: 'b.pdf', mimeType: 'application/pdf', buffer: Buffer.from(b) },
  ]);
  const merged = page.waitForEvent('download');
  await page.locator('#mergePdf').click();
  const mergedFile = await merged;
  expect(mergedFile.suggestedFilename()).toBe('merged.pdf');
  await expect(page.locator('#pdfStatus')).toContainText('Merged PDF downloaded');
  const split = page.waitForEvent('download');
  await page.locator('#splitPdf').click();
  const splitFile = await split;
  expect(splitFile.suggestedFilename()).toBe('page-1.pdf');
  await expect(page.locator('#pdfStatus')).toContainText('Split pages downloaded');
  const imageBuffer = await page.evaluate(async () => { const c = document.createElement('canvas'); c.width = 2; c.height = 2; const ctx = c.getContext('2d'); ctx.fillStyle = '#336699'; ctx.fillRect(0, 0, 2, 2); return await (await fetch(c.toDataURL('image/png'))).arrayBuffer(); });
  await page.locator('#imageFiles').setInputFiles({ name: 'tiny.png', mimeType: 'image/png', buffer: Buffer.from(imageBuffer) });
  const imagePdf = page.waitForEvent('download');
  await page.locator('#imagesPdf').click();
  const imagePdfFile = await imagePdf;
  expect(imagePdfFile.suggestedFilename()).toBe('images-to-pdf.pdf');
  await expect(page.locator('#pdfStatus')).toContainText('Image PDF downloaded');
});

test('new pages remain usable on a narrow mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/global-arcade.html');
  await expect(page.locator('.games')).toHaveCSS('grid-template-columns', /\d+px/);
  const columns = await page.locator('.games').evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length);
  expect(columns).toBe(1);
  await page.goto('/free-tools.html');
  const toolColumns = await page.locator('.grid').first().evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length);
  expect(toolColumns).toBe(1);
});
