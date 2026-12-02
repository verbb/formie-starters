/**
 * A smoke test of every starter in a real browser, run against the Craft site and the front ends'
 * dev servers (`npm run dev` here, with the Craft site installed by craft/scripts/install.sh). In
 * each starter it draws the single-page form in every rendering mode, submits it, and switches to
 * the multi-page form with the starter's own picker.
 *
 *     npm run smoke
 *     npm run smoke -- --only=craft,react
 *
 * Each starter's address can be changed with SMOKE_<NAME>_URL, such as SMOKE_NEXT_URL. To check the
 * builds Craft serves itself, at /react/, /vue/ and so on, set SMOKE_HOSTED_URL to the Craft site
 * (after `npm run assemble:hosted` locally, or the hosted site's address). Every run leaves one
 * submission for each form it submits. Install a browser first with `npx playwright install chromium`.
 */
import { chromium } from 'playwright';

const hosted = process.env.SMOKE_HOSTED_URL?.replace(/\/$/, '');
const address = (name, local) => process.env[`SMOKE_${name.toUpperCase()}_URL`] ?? (hosted ? `${hosted}/${name}` : local);

const urls = {
  craft: process.env.SMOKE_CRAFT_URL ?? hosted ?? 'https://formie-starters.ddev.site',
  react: address('react', 'http://localhost:5173'),
  vue: address('vue', 'http://localhost:5174'),
  web: address('web', 'http://localhost:5175'),
  next: address('next', 'http://localhost:3001'),
  nuxt: address('nuxt', 'http://localhost:3002'),
};
const only = process.argv.find((argument) => argument.startsWith('--only='))?.slice(7).split(',');

// The four ways each front end draws a form, as the paths of its mode tabs.
const modes = ['server-rendered/rest', 'server-rendered/graphql', 'client-rendered/rest', 'client-rendered/graphql'];

const browser = await chromium.launch();
const failures = [];

async function check(name, run) {
  if (only && !only.includes(name)) return;

  const context = await browser.newContext({ ignoreHTTPSErrors: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  // A refused request, such as a 403 from Formie, so one the page swallows still fails the check.
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  });

  const expect = (label, actual, expected) => {
    const ok = typeof expected === 'function' ? expected(actual) : actual === expected;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${label} (${JSON.stringify(actual)})`);
    if (!ok) failures.push(`${name}: ${label}`);
  };

  try {
    await run(page, expect);
    expect('no page, console or request errors', [...new Set(errors)], (list) => list.length === 0);
  } catch (error) {
    console.log(`FAIL ${name}: ${error.message.split('\n')[0]}`);
    failures.push(`${name}: ${error.message.split('\n')[0]}`);
  } finally {
    await context.close();
  }
}

// The visible fields a person fills in. Formie's honeypot field is visible to a browser too, though
// not to people, so it's left out, as filling it marks the submission as spam.
const fields = (page) => page.locator('main :is(input[type="text"], input[type="email"], textarea):visible:not(.formie-hp *)');

/**
 * Waits for the form to draw, then returns its handle. Server-rendered forms carry it as
 * `data-formie-handle` and forms an app draws as `data-formie-definition`. The Nuxt starter draws its
 * client-rendered form with its own markup, which has neither, so that returns null.
 */
async function drawnForm(page) {
  await fields(page).first().waitFor({ timeout: 30000 });
  const form = page.locator('form[data-formie-handle]:visible, form[data-formie-definition]:visible').first();

  if (!(await form.count())) return null;

  return (await form.getAttribute('data-formie-handle')) ?? form.getAttribute('data-formie-definition');
}

// Waits for the drawn form to change to another one, after a picker swaps it.
async function waitForHandle(page, handle) {
  await page.waitForFunction((expected) => [...document.querySelectorAll('form[data-formie-handle], form[data-formie-definition]')]
    .some((form) => form.offsetParent && (form.dataset.formieHandle ?? form.dataset.formieDefinition) === expected), handle, { timeout: 30000 });
}

/**
 * Fills in and submits the single-page form. Formie turns away a submission made faster than a
 * person could type it, while still telling the visitor it was saved, so it waits a few seconds
 * before submitting.
 */
async function submit(page, expect, label) {
  await drawnForm(page);

  const inputs = fields(page);
  for (let i = 0; i < (await inputs.count()); i++) {
    const input = inputs.nth(i);
    const [tag, type, placeholder] = await input.evaluate((element) => [element.tagName, element.type, element.placeholder ?? '']);

    if (tag === 'TEXTAREA') {
      await input.fill(`Sent by the starters' smoke test from ${label}.`);
    } else if (type === 'email' || placeholder.includes('@')) {
      await input.fill('smoke@example.com');
    } else {
      await input.fill(i === 0 ? 'Smoke' : 'Test');
    }
  }

  await page.waitForTimeout(6000);
  await page.locator('main').getByRole('button', { name: 'Submit', exact: true }).first().click();

  const saved = await page.getByText('Submission saved.').first().waitFor({ timeout: 20000 }).then(() => true, () => false);
  expect(`${label} submits`, saved, true);
}

// Picks the multi-page form with the starter's own picker, a button on Craft's pages and a link in
// the front ends.
async function pickMultiPage(page, expect, role) {
  await page.getByRole(role, { name: 'Multi-page', exact: true }).first().click();
  const swapped = await waitForHandle(page, 'multiPage').then(() => true, () => false);
  expect('the form picker swaps in the multi-page form', swapped, true);
}

await check('craft', async (page, expect) => {
  for (const [starter, role] of [['sprig', 'button'], ['datastar', 'button'], ['barba', 'link']]) {
    await page.goto(`${urls.craft}/${starter}`);
    expect(`${starter} draws the single-page form`, await drawnForm(page), 'singlePage');
    await submit(page, expect, starter);

    await page.goto(`${urls.craft}/${starter}`);
    await drawnForm(page);
    await pickMultiPage(page, expect, role);
  }
});

for (const name of ['react', 'vue', 'web', 'next', 'nuxt']) {
  await check(name, async (page, expect) => {
    for (const mode of modes) {
      await page.goto(`${urls[name]}/${mode}`);
      expect(`${mode} draws the single-page form`, await drawnForm(page), (handle) => handle === 'singlePage' || (name === 'nuxt' && handle === null));
      await submit(page, expect, mode);
    }

    await page.goto(`${urls[name]}/${modes[0]}`);
    await drawnForm(page);
    await pickMultiPage(page, expect, 'link');
  });
}

await browser.close();

if (failures.length) {
  console.log(`\n${failures.length} check${failures.length === 1 ? '' : 's'} failed.`);
  process.exit(1);
}

console.log('\nEvery check passed.');
