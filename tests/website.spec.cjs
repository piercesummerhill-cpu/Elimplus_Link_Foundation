const { test, expect } = require('@playwright/test');
const fs = require('fs');

const baseURL = process.env.BASE_URL || 'http://127.0.0.1:4173';
const primaryPages = [
  '/',
  '/about/',
  '/leadership-governance/',
  '/programs/',
  '/projects/',
  '/partnerships/',
  '/news/',
  '/resources/',
  '/support/',
  '/contact/',
];

test.describe('ELF website browser QA', () => {
  test('all primary pages render at desktop, tablet and mobile widths', async ({ browser }) => {
    test.setTimeout(90000);
    const viewports = [
      { width: 1440, height: 900, label: 'desktop' },
      { width: 768, height: 1024, label: 'tablet' },
      { width: 390, height: 844, label: 'mobile' },
      { width: 320, height: 720, label: 'small mobile' },
    ];

    fs.mkdirSync('test-results/screenshots', { recursive: true });
    for (const viewport of viewports) {
      const context = await browser.newContext({ viewport });
      const page = await context.newPage();

      for (const path of primaryPages) {
        const response = await page.goto(baseURL + path);
        expect(response && response.status(), `${path} should return a successful response at ${viewport.label}`).toBe(200);
        await expect(page.locator('main#main')).toHaveCount(1);
        await expect(page.locator('h1')).toHaveCount(1);
        if (path === '/' && viewport.width <= 1000) {
          const heroCopy = await page.locator('.hero-home .hero-copy').boundingBox();
          expect(heroCopy.width, `homepage hero copy should use the available width at ${viewport.label}`).toBeGreaterThan(viewport.width * 0.65);
        }

        const dimensions = await page.evaluate(() => ({
          viewport: document.documentElement.clientWidth,
          document: document.documentElement.scrollWidth,
          body: document.body.scrollWidth,
        }));
        expect(dimensions.document, `${path} document overflow at ${viewport.label}: ${JSON.stringify(dimensions)}`).toBeLessThanOrEqual(dimensions.viewport + 1);
        expect(dimensions.body, `${path} body overflow at ${viewport.label}: ${JSON.stringify(dimensions)}`).toBeLessThanOrEqual(dimensions.viewport + 1);

        expect(await page.locator('img:not([alt])').count(), `${path} contains an image without an alt attribute`).toBe(0);

        // Trigger scroll-reveal sections and native lazy-loaded images before visual assertions.
        const images = await page.locator('img').all();
        for (const image of images) {
          await image.scrollIntoViewIfNeeded();
          await expect.poll(() => image.evaluate((element) => element.complete && element.naturalWidth > 0), {
            message: `${path} image ${await image.getAttribute('src')} should load at ${viewport.label}`,
          }).toBe(true);
        }

        if (path === '/' || (['/programs/', '/projects/', '/contact/'].includes(path) && ['desktop', 'mobile'].includes(viewport.label))) {
          // Reveal each section through the same scroll path a visitor uses before capturing the full page.
          for (const reveal of await page.locator('.reveal').all()) {
            await reveal.evaluate((element) => element.scrollIntoView({ block: 'center' }));
            await expect(reveal).toHaveClass(/is-visible/);
          }
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.waitForTimeout(700);
          await page.screenshot({ path: `test-results/screenshots/${path === '/' ? 'home' : path.split('/')[1]}-${viewport.label}.png`, fullPage: true });
        }
      }

      await context.close();
    }
  });

  test('menu, dropdowns, Escape and navigation links work at desktop and mobile widths', async ({ browser }) => {
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 },
    ]) {
      const page = await browser.newPage({ viewport });
      await page.goto(baseURL + '/');

      const menuButton = page.locator('.menu');
      const navigation = page.locator('#nav');

      await expect(menuButton).toBeVisible();
      await expect(menuButton).toHaveAttribute('aria-expanded', 'false');
      await menuButton.click();
      await expect(menuButton).toHaveAttribute('aria-expanded', 'true');
      await expect(navigation).toBeVisible();

      const aboutGroup = navigation.locator('details.nav-group').filter({ hasText: 'About Us' });
      await navigation.locator('summary').filter({ hasText: 'About Us' }).click();
      await expect(aboutGroup).toHaveAttribute('open', '');
      await expect(aboutGroup.locator('.nav-submenu')).toBeVisible();

      await page.keyboard.press('Escape');
      await expect(menuButton).toHaveAttribute('aria-expanded', 'false');
      await expect(aboutGroup).not.toHaveAttribute('open', '');
      await expect(menuButton).toBeFocused();

      await menuButton.click();
      await navigation.locator('summary').filter({ hasText: 'Our Programmes' }).click();
      const programmeGroup = navigation.locator('details.nav-group').filter({ hasText: 'Our Programmes' });
      await expect(programmeGroup.locator('.nav-submenu')).toBeVisible();
      await navigation.getByRole('link', { name: 'All Programmes' }).click();
      await expect(page).toHaveURL(/\/programs\/$/);
      await expect(menuButton).toHaveAttribute('aria-expanded', 'false');
      await page.close();
    }
  });

  test('project filters show only the selected status and restore all categories', async ({ page }) => {
    await page.goto(baseURL + '/projects/');

    const ongoing = page.locator('[data-project-status="ongoing"]');
    const completed = page.locator('[data-project-status="completed"]');
    const proposed = page.locator('[data-project-status="proposed"]');

    await page.getByRole('button', { name: 'Proposed', exact: true }).click();
    await expect(proposed).toBeVisible();
    await expect(ongoing).toBeHidden();
    await expect(completed).toBeHidden();
    await expect(page.locator('.filter-status')).toHaveText('Showing proposed projects.');
    await expect(page.getByRole('button', { name: 'Proposed', exact: true })).toHaveAttribute('aria-pressed', 'true');

    await page.getByRole('button', { name: 'Ongoing', exact: true }).click();
    await expect(ongoing).toBeVisible();
    await expect(completed).toBeHidden();
    await expect(proposed).toBeHidden();

    await page.getByRole('button', { name: 'Completed', exact: true }).click();
    await expect(completed).toBeVisible();
    await expect(ongoing).toBeHidden();
    await expect(proposed).toBeHidden();

    await page.getByRole('button', { name: 'All projects', exact: true }).click();
    await expect(ongoing).toBeVisible();
    await expect(completed).toBeVisible();
    await expect(proposed).toBeVisible();
    await expect(page.locator('.filter-status')).toHaveText('Showing all project categories.');
  });

  test('contact and partnership forms validate required fields and prepare email hand-off', async ({ page }) => {
    await page.goto(baseURL + '/contact/');
    const contactForm = page.locator('form[data-email-form]');
    const contactNotice = contactForm.locator('.form-note');

    await expect(contactForm).toHaveCount(1);
    expect(await contactForm.evaluate((form) => form.checkValidity())).toBe(false);
    await contactForm.getByLabel('Full name').fill('Browser QA Test');
    await contactForm.getByLabel('Email address').fill('qa@example.org');
    await contactForm.getByLabel('Subject').fill('Automated website test');
    await contactForm.getByLabel('Message').fill('This is an automated browser test. No reply is required.');
    expect(await contactForm.evaluate((form) => form.checkValidity())).toBe(true);
    await contactForm.locator('button[type="submit"]').click({ noWaitAfter: true });
    await expect(contactNotice).toContainText('Your email application should open');

    await page.goto(baseURL + '/partnerships/');
    const partnershipForm = page.locator('form[data-email-form]');
    const partnershipNotice = partnershipForm.locator('.form-note');

    expect(await partnershipForm.evaluate((form) => form.checkValidity())).toBe(false);
    await partnershipForm.getByLabel('Full name').fill('Browser QA Test');
    await partnershipForm.getByLabel('Email address').fill('qa@example.org');
    await partnershipForm.getByLabel('Area of partnership interest').selectOption({ label: 'Digital learning and innovation' });
    await partnershipForm.getByLabel('How would you like to collaborate?').fill('Automated test content. No submission should be sent.');
    expect(await partnershipForm.evaluate((form) => form.checkValidity())).toBe(true);
    await partnershipForm.locator('button[type="submit"]').click({ noWaitAfter: true });
    await expect(partnershipNotice).toContainText('Your email application should open');
  });

  test('skip link is the first keyboard stop and reduced-motion users receive visible content', async ({ page }) => {
    await page.goto(baseURL + '/');
    await page.keyboard.press('Tab');
    await expect(page.locator(':focus')).toHaveClass(/skip/);

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    const hiddenRevealCount = await page.locator('.reveal:not(.is-visible)').count();
    expect(hiddenRevealCount).toBe(0);
  });
});


test('motion design initializes correctly and respects reduced-motion preferences', async ({ page }) => {
  await page.goto(baseURL + '/');

  const heading = page.locator('.hero-home h1');
  await expect(heading.locator('.kinetic-word').first()).toBeVisible();
  await expect(heading).toHaveAttribute('aria-label', /.+/);

  const parallaxOffset = await page.locator('.hero-home').evaluate((hero) =>
    getComputedStyle(hero).getPropertyValue('--parallax-before-y').trim()
  );
  expect(parallaxOffset).not.toBe('');

  const nextSection = page.locator('main section').nth(1);
  await nextSection.scrollIntoViewIfNeeded();
  await expect(nextSection).toHaveClass(/is-visible/);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await expect(page.locator('.hero-home h1 .kinetic-word')).toHaveCount(0);
  await expect(page.locator('body')).toHaveCSS('animation-name', 'none');
  expect(await page.locator('.reveal:not(.is-visible)').count()).toBe(0);
  const programmeCard = page.locator('.programme-card').first();
  await programmeCard.hover();
  await expect(programmeCard).toHaveCSS('transform', 'none');
});
