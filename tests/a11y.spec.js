const { test, expect } = require('@playwright/test');
const { scan, format } = require('./axe-helper');

async function expectNoViolations(page) {
  const violations = await scan(page);
  expect(violations, format(violations)).toEqual([]);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test.describe('axe: 0 violations in every state', () => {
  test('default page', async ({ page }) => {
    await expectNoViolations(page);
  });

  test('modal open', async ({ page }) => {
    await page.getByRole('button', { name: 'Open a new ticket' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expectNoViolations(page);
  });

  for (const name of ['Open tickets', 'Knowledge base', 'Service status']) {
    test(`tab: ${name}`, async ({ page }) => {
      await page.getByRole('tab', { name }).click();
      await expect(page.getByRole('tab', { name })).toHaveAttribute('aria-selected', 'true');
      await expectNoViolations(page);
    });
  }

  test('accordion fully expanded', async ({ page }) => {
    for (const btn of await page.locator('.accordion__trigger').all()) await btn.click();
    await expect(page.locator('.accordion__trigger[aria-expanded="true"]')).toHaveCount(3);
    await expectNoViolations(page);
  });

  test('form with errors showing', async ({ page }) => {
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.locator('#error-summary')).toContainText('3 problems');
    await expectNoViolations(page);
  });

  test('form success state', async ({ page }) => {
    await page.getByLabel('Full name').fill('Arya Bhardwaj');
    await page.getByLabel('Email address').fill('arya@example.com');
    await page.getByLabel('Message').fill('Hello');
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.locator('#form-success')).toContainText('Thanks');
    await expectNoViolations(page);
  });
});

test.describe('page shell', () => {
  test('landmarks, one h1, lang', async ({ page }) => {
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('h1')).toHaveCount(1);
    for (const role of ['banner', 'navigation', 'main', 'contentinfo']) {
      await expect(page.getByRole(role)).toHaveCount(1);
    }
  });

  test('skip link is first tab stop and moves focus to main', async ({ page }) => {
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to main content' });
    await expect(skip).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#main')).toBeFocused();
  });

  test('no horizontal scroll at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(overflow).toBe(false);
  });
});

test.describe('modal behaviour', () => {
  test('focus moves into the dialog and main content is inert', async ({ page }) => {
    await page.getByRole('button', { name: 'Open a new ticket' }).click();
    const dialog = page.getByRole('dialog', { name: 'Open a new ticket' });
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
    expect(await page.locator('main').evaluate((m) => m.closest('[inert]') !== null)).toBe(true);
  });

  test('Tab and Shift+Tab stay inside the modal', async ({ page }) => {
    await page.getByRole('button', { name: 'Open a new ticket' }).click();
    const inside = () => page.getByRole('dialog').evaluate((d) => d.contains(document.activeElement));
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Tab');
      expect(await inside()).toBe(true);
    }
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Shift+Tab');
      expect(await inside()).toBe(true);
    }
  });

  test('Esc closes and focus returns to the trigger', async ({ page }) => {
    const trigger = page.getByRole('button', { name: 'Open a new ticket' });
    await trigger.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(trigger).toBeFocused();
    expect(await page.locator('#app').evaluate((a) => a.inert)).toBe(false);
  });
});

test.describe('tabs behaviour', () => {
  test('arrow keys, Home and End move between tabs; only the active tab is tabbable', async ({ page }) => {
    const tabs = page.getByRole('tab');
    await tabs.first().focus();
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(1)).toBeFocused();
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('End');
    await expect(tabs.nth(2)).toBeFocused();
    await page.keyboard.press('ArrowRight'); // wraps
    await expect(tabs.nth(0)).toBeFocused();
    await page.keyboard.press('ArrowLeft'); // wraps back
    await expect(tabs.nth(2)).toBeFocused();
    await page.keyboard.press('Home');
    await expect(tabs.nth(0)).toBeFocused();
    await expect(tabs.nth(0)).toHaveAttribute('tabindex', '0');
    await expect(tabs.nth(1)).toHaveAttribute('tabindex', '-1');
    await expect(tabs.nth(2)).toHaveAttribute('tabindex', '-1');
  });
});

test.describe('accordion behaviour', () => {
  test('Enter and Space toggle aria-expanded', async ({ page }) => {
    const btn = page.locator('.accordion__trigger').first();
    await btn.focus();
    await page.keyboard.press('Enter');
    await expect(btn).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Space');
    await expect(btn).toHaveAttribute('aria-expanded', 'false');
  });
});

test.describe('form behaviour', () => {
  test('errors set aria-invalid, are described, and focus goes to the summary', async ({ page }) => {
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.locator('#error-summary')).toBeFocused();
    const name = page.getByLabel('Full name');
    await expect(name).toHaveAttribute('aria-invalid', 'true');
    await expect(name).toHaveAttribute('aria-describedby', /name-error/);
    await expect(page.locator('#name-error')).toHaveText('Enter your full name');
  });
});
