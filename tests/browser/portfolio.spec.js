import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

test('page, project filters, search and empty-state recovery', async ({ page }) => {
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Thoughtful code.');
  await expect(page.locator('.project-card')).toHaveCount(6);
  await page.getByRole('button', { name: 'Frontend', exact: true }).click();
  await expect(page.locator('.project-card')).toHaveCount(3);
  await page.getByRole('searchbox', { name: 'Search projects' }).fill('bloom');
  await expect(page.locator('.project-card')).toHaveCount(1);
  await expect(page.locator('.project-card h3')).toHaveText('FutureBloom');
  await page.getByRole('searchbox').fill('not-found');
  await expect(page.getByRole('heading', { name: 'No projects found' })).toBeVisible();
  await page.getByRole('button', { name: 'Reset filters' }).click();
  await expect(page.locator('.project-card')).toHaveCount(6);
  expect(errors).toEqual([]);
});

test('case study works via click, Escape, direct link and browser back', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Golden Loom Myanmar', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('dialog').getByRole('link', { name: 'Visit live demo' })).toHaveAttribute('href', 'https://golden-loom-myanmar.vercel.app/');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.goto('/#project/qk-clearance');
  await expect(page.getByRole('dialog')).toContainText('In development');
  await expect(page.getByRole('dialog').getByRole('link', { name: 'Visit live demo' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Close project details' }).click();
  await expect(page).toHaveURL(/#work$/);
  await page.getByRole('link', { name: 'FutureBloom', exact: true }).click();
  await page.goBack();
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('contact fallback, resume and legacy URLs are functional', async ({ page, request }) => {
  await page.goto('/#contact');
  await expect(page.getByRole('link', { name: 'kyawtkyawtzin1987@gmail.com' })).toHaveAttribute('href', 'mailto:kyawtkyawtzin1987@gmail.com');
  await expect(page.getByRole('button', { name: 'Open email draft' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Send message' })).toHaveCount(0);
  const resume = await request.get('/resume.html'); expect(resume.status()).toBe(200);
  const resumeText = await resume.text();
  expect(resumeText).toContain('Bachelor of Computer Science (Hons)');
  expect(resumeText).toContain('2004–2008');
  expect(resumeText).toContain('B.C.Sc (Hons) passed with credit in 2008, qualifying for master’s class.');
  await expect(page.locator('#journey')).toContainText('Bachelor of Computer Science (Hons)');
  await expect(page.locator('#journey')).toContainText('qualifying for master’s class.');
  await expect(page.locator('#about')).toContainText('Computer Science graduate (B.C.Sc Hons)');
  const pdf = await request.get('/kyawt-developer-cv.pdf'); expect(pdf.headers()['content-type']).toContain('application/pdf');
  const hash = buffer => createHash('sha256').update(buffer).digest('hex');
  expect(hash(await pdf.body())).toBe(hash(await readFile('public/kyawt-developer-cv.pdf')));
  await expect(page.locator('#journey')).toContainText('Majid Al Futtaim, Dubai');
  await expect(page.locator('#journey')).not.toContainText('Web Developer Trainee');
  await page.goto('/experiences.html'); await expect(page).toHaveURL(/#work$/);
});

test('responsive layout, menu and screenshots', async ({ page }, testInfo) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  if (testInfo.project.name === 'mobile') {
    await page.getByRole('button', { name: 'Open navigation' }).click();
    await expect(page.getByRole('navigation')).toBeVisible();
    await page.getByRole('navigation').getByRole('link', { name: 'About', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Open navigation' })).toHaveAttribute('aria-expanded', 'false');
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(page.locator('#root')).toHaveCount(1);
  const portrait = page.getByRole('img', { name: 'Portrait of Kyawt Kyawt Zin', exact: true });
  await expect(portrait).toBeVisible();
  expect(await portrait.evaluate(image => image.complete && image.naturalWidth > 0)).toBe(true);
  expect(await portrait.evaluate(image => image.currentSrc)).toContain('kyawt-portrait-');
  await page.screenshot({ path: `test-results/${testInfo.project.name}-portfolio.png`, fullPage: true, animations: 'disabled' });
});

test('small phones and tablet layouts do not overflow', async ({ page }) => {
  for (const width of [320, 375, 768, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `horizontal overflow at ${width}px`).toBeLessThanOrEqual(width);
  }
});

test('contact form handles validation, success and delivery failure', async ({ page }) => {
  await page.route('**/api/health', route => route.fulfill({ json: { ok: true, contactEnabled: true } }));
  await page.route('**/api/contact', route => route.fulfill({ json: { message: 'Test email server accepted this message.' } }));
  await page.goto('/#contact');
  await page.getByLabel('Your name', { exact: true }).fill('Test Visitor');
  await page.getByLabel('Email address', { exact: true }).fill('visitor@example.com');
  await page.getByLabel('What’s this about?').selectOption('Collaboration');
  await page.getByLabel('Your message', { exact: true }).fill('A local browser test of this contact form.');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Test email server accepted' })).toBeVisible();
  await expect(page.getByLabel('Your name', { exact: true })).toHaveValue('');
  await page.route('**/api/contact', route => route.fulfill({ status: 502, json: { error: 'Email delivery is unavailable right now. Please email me directly.' } }));
  await page.getByLabel('Your name', { exact: true }).fill('Test Visitor');
  await page.getByLabel('Email address', { exact: true }).fill('visitor@example.com');
  await page.getByLabel('What’s this about?').selectOption('General inquiry');
  await page.getByLabel('Your message', { exact: true }).fill('A local browser test of the error handling.');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Email delivery is unavailable' })).toBeVisible();
  await expect(page.getByLabel('Your name', { exact: true })).toHaveValue('Test Visitor');
});
