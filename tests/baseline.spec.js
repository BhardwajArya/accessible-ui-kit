const { test, expect } = require('@playwright/test');
const { scan, format } = require('./axe-helper');

// Records how broken before.html is. Run: npm run test:baseline
test('before.html has axe violations (intentionally broken)', async ({ page }, testInfo) => {
  await page.goto('/before.html');
  const violations = await scan(page);
  const nodes = violations.reduce((n, v) => n + v.nodes.length, 0);
  console.log(`BASELINE before.html: ${violations.length} rules violated, ${nodes} failing elements\n${format(violations)}`);
  await testInfo.attach('baseline-violations.txt', { body: format(violations) });
  expect(violations.length).toBeGreaterThan(0);
});
