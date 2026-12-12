import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page, type Route } from '@playwright/test';

/**
 * The Start wizard, driven with the keyboard. Nothing leaves the browser:
 * Cloudflare's Turnstile script is replaced by a stub that hands out the
 * documented dummy token, and `actions.start.submit` is answered here.
 */

const DRAFT_KEY = 'cesco-start-draft';
const DUMMY_TOKEN = 'XXXX.DUMMY.TOKEN.XXXX';

const TURNSTILE_STUB = `
  window.turnstile = {
    render(container, options) {
      const box = document.createElement('div');
      box.textContent = 'Turnstile';
      container.append(box);
      setTimeout(() => options.callback(${JSON.stringify(DUMMY_TOKEN)}), 20);
      return 'widget-' + Math.random().toString(36).slice(2);
    },
    remove() {},
  };
`;

const copy = {
  es: {
    path: '/empezar/',
    title: 'Cuéntame qué quieres construir',
    step: (n: number) => `Paso ${n} de 5`,
    next: 'Continuar',
    back: 'Atrás',
    send: 'Enviar',
    headings: [
      '¿Qué tienes en mente?',
      'Tu proyecto',
      '¿Qué tienes ya?',
      '¿Qué debe lograr?',
      'Contacto y resumen',
    ],
    options: { first: 'Algo nuevo', second: 'Mejorar lo que ya tengo' },
    assets: ['Logo y colores', 'Dominio'],
    business: '¿Qué hace tu negocio o proyecto?',
    audience: '¿Quién lo va a usar?',
    goal: 'Si todo sale bien, ¿qué cambia para ti?',
    name: 'Tu nombre',
    email: 'Correo',
    errors: {
      projectType: 'Elige una opción para continuar. Si dudas, marca «Todavía no lo sé».',
      business: 'Cuéntame en una o dos frases qué hace tu negocio.',
      email: 'Escribe un correo válido, por ejemplo nombre@dominio.com.',
    },
    summaryLabel: 'Tu proyecto',
    editBusiness: 'Editar Tu proyecto',
    empty: 'Sin indicar',
    restored: 'Retomaste tu borrador',
    discard: 'Descartar borrador',
    saved: 'Borrador guardado en este navegador',
    done: 'Recibido',
    restart: 'Empezar de nuevo',
    alert: 'No se pudo enviar',
    retry: 'Reintentar',
    rateLimited: 'Hubo demasiados intentos seguidos. Espera un minuto y vuelve a intentarlo.',
  },
  en: {
    path: '/en/start/',
    title: 'Tell me what you want to build',
    step: (n: number) => `Step ${n} of 5`,
    next: 'Continue',
    back: 'Back',
    send: 'Send',
    headings: [
      'What do you have in mind?',
      'Your project',
      'What do you already have?',
      'What should it achieve?',
      'Contact and summary',
    ],
    options: { first: 'Something new', second: 'Improve what I have' },
    assets: ['Logo and colors', 'Domain'],
    business: 'What does your business or project do?',
    audience: 'Who will use it?',
    goal: 'If everything goes well, what changes for you?',
    name: 'Your name',
    email: 'Email',
    errors: {
      projectType: 'Pick an option to continue. If you\'re unsure, choose "I don\'t know yet".',
      business: 'Tell me in a sentence or two what your business does.',
      email: 'Enter a valid email, for example name@domain.com.',
    },
    summaryLabel: 'Your project',
    editBusiness: 'Edit Your project',
    empty: 'Not specified',
    restored: 'You picked up your draft',
    discard: 'Discard draft',
    saved: 'Draft saved in this browser',
    done: 'Received',
    restart: 'Start over',
    alert: "It couldn't be sent",
    retry: 'Try again',
    rateLimited: 'There were too many attempts in a row. Wait a minute and try again.',
  },
} as const;

type Copy = (typeof copy)[keyof typeof copy];

async function stubTurnstile(page: Page) {
  await page.route('https://challenges.cloudflare.com/**', (route) =>
    route.fulfill({ contentType: 'text/javascript', body: TURNSTILE_STUB })
  );
}

const actionRoute = /\/_actions\/start\.submit\/?(\?.*)?$/;

function succeed(route: Route) {
  // Astro serializes action results with devalue: `[{ id: 1 }, "<id>"]`.
  return route.fulfill({
    status: 200,
    contentType: 'application/json+devalue',
    body: JSON.stringify([{ id: 1 }, 'inquiry-1']),
  });
}

function failWithServerError(route: Route) {
  return route.fulfill({
    status: 500,
    contentType: 'application/json',
    body: JSON.stringify({
      type: 'AstroActionError',
      code: 'INTERNAL_SERVER_ERROR',
      status: 500,
      message: 'The inquiry could not be saved. Please try again.',
    }),
  });
}

async function openWizard(page: Page, t: Copy) {
  await stubTurnstile(page);
  await page.goto(t.path);
  await expect(page.locator('[data-wizard-step]')).toBeVisible();
}

function heading(page: Page, t: Copy, step: number) {
  return page.getByRole('heading', { level: 2, name: t.headings[step - 1] });
}

/** Presses Tab until `target` has focus, failing after `limit` presses. */
async function tabTo(page: Page, target: Locator, limit = 30) {
  for (let i = 0; i < limit; i += 1) {
    if (await target.evaluate((element) => element === document.activeElement)) return;
    await page.keyboard.press('Tab');
  }
  await expect(target).toBeFocused();
}

/**
 * Starts from the step 1 heading (where focus lands after navigation) and
 * tabs into the radio group, as a keyboard user would.
 */
async function tabIntoProjectTypes(page: Page, t: Copy) {
  await heading(page, t, 1).focus();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('radio', { name: t.options.first })).toBeFocused();
}

/** Fills steps 1–4 with the keyboard, ending on step 5. */
async function fillToContact(page: Page, t: Copy) {
  await tabIntoProjectTypes(page, t);
  await page.keyboard.press('Space');
  await tabTo(page, page.getByRole('button', { name: t.next }));
  await page.keyboard.press('Enter');
  await expect(heading(page, t, 2)).toBeFocused();

  await tabTo(page, page.getByLabel(t.business));
  await page.keyboard.type('A small bakery that sells bread and cakes.');
  await tabTo(page, page.getByLabel(t.audience));
  await page.keyboard.press('Enter');
  await expect(heading(page, t, 3)).toBeFocused();

  await tabTo(page, page.getByRole('checkbox', { name: t.assets[0] }));
  await page.keyboard.press('Space');
  await tabTo(page, page.getByRole('button', { name: t.next }));
  await page.keyboard.press('Enter');
  await expect(heading(page, t, 4)).toBeFocused();

  await tabTo(page, page.getByLabel(t.goal));
  await page.keyboard.type('Get more orders without answering every call.');
  await tabTo(page, page.getByRole('button', { name: t.next }));
  await page.keyboard.press('Enter');
  await expect(heading(page, t, 5)).toBeFocused();
}

for (const [lang, t] of Object.entries(copy)) {
  test.describe(`start wizard (${lang})`, () => {
    test('walks the five steps with the keyboard and sends', async ({ page }) => {
      const requests: unknown[] = [];
      await page.route(actionRoute, (route) => {
        requests.push(route.request().postDataJSON());
        return succeed(route);
      });
      await openWizard(page, t);

      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(t.title);
      await expect(page.getByText(t.step(1))).toBeVisible();
      await expect(page.getByRole('button', { name: t.back })).toBeHidden();

      // Step 1: continuing without a choice shows the error on the first radio.
      await tabIntoProjectTypes(page, t);
      await tabTo(page, page.getByRole('button', { name: t.next }));
      await page.keyboard.press('Enter');
      await expect(page.getByText(t.errors.projectType)).toBeVisible();
      await expect(page.getByRole('radio', { name: t.options.first })).toBeFocused();
      await expect(page.getByRole('radiogroup')).toHaveAttribute('aria-invalid', 'true');

      await page.keyboard.press('ArrowRight');
      await expect(page.getByRole('radio', { name: t.options.second })).toBeChecked();
      await expect(page.getByText(t.errors.projectType)).toBeHidden();
      await tabTo(page, page.getByRole('button', { name: t.next }));
      await page.keyboard.press('Enter');

      // Step 2: the description is required.
      await expect(heading(page, t, 2)).toBeFocused();
      await expect(page.getByText(t.step(2))).toBeVisible();
      const business = page.getByLabel(t.business);
      await tabTo(page, business);
      await page.keyboard.type('Bakery');
      await tabTo(page, page.getByRole('button', { name: t.next }));
      await page.keyboard.press('Enter');
      await expect(page.getByText(t.errors.business)).toBeVisible();
      await expect(business).toBeFocused();
      await expect(business).toHaveAttribute('aria-invalid', 'true');
      await page.keyboard.type(' in the old town that bakes bread every morning.');
      await expect(page.getByText(t.errors.business)).toBeHidden();
      await tabTo(page, page.getByLabel(t.audience));
      await page.keyboard.type('Neighbours');
      await page.keyboard.press('Enter');

      // Step 3, then back to 2 and forward again: answers are kept.
      await expect(heading(page, t, 3)).toBeFocused();
      await tabTo(page, page.getByRole('checkbox', { name: t.assets[0] }));
      await page.keyboard.press('Space');
      await tabTo(page, page.getByRole('checkbox', { name: t.assets[1] }));
      await page.keyboard.press('Space');
      await tabTo(page, page.getByRole('button', { name: t.back }));
      await page.keyboard.press('Enter');
      await expect(heading(page, t, 2)).toBeFocused();
      await expect(business).toHaveValue(/old town/);
      await tabTo(page, page.getByRole('button', { name: t.next }));
      await page.keyboard.press('Enter');
      await expect(heading(page, t, 3)).toBeFocused();
      await expect(page.getByRole('checkbox', { name: t.assets[1] })).toBeChecked();
      await tabTo(page, page.getByRole('button', { name: t.next }));
      await page.keyboard.press('Enter');

      // Step 4.
      await expect(heading(page, t, 4)).toBeFocused();
      await tabTo(page, page.getByLabel(t.goal));
      await page.keyboard.type('More orders on weekdays.');
      await tabTo(page, page.getByRole('button', { name: t.next }));
      await page.keyboard.press('Enter');

      // Step 5: an invalid email stops the send.
      await expect(heading(page, t, 5)).toBeFocused();
      await expect(page.getByRole('button', { name: t.send })).toBeVisible();
      await tabTo(page, page.getByLabel(t.name, { exact: true }));
      await page.keyboard.type('Ana');
      await tabTo(page, page.getByLabel(t.email, { exact: true }));
      await page.keyboard.type('ana@');
      await page.keyboard.press('Enter');
      await expect(page.getByText(t.errors.email)).toBeVisible();
      await expect(page.getByLabel(t.email, { exact: true })).toBeFocused();
      await page.keyboard.type('example.com');

      // The summary shows the answers and edits jump back to their step.
      const summary = page.locator('[data-wizard-summary]');
      await expect(summary).toContainText(t.options.second);
      await expect(summary).toContainText('old town');
      await expect(summary).toContainText(t.empty);
      const edit = page.getByRole('button', { name: t.editBusiness });
      await tabTo(page, edit);
      await page.keyboard.press('Enter');
      await expect(heading(page, t, 2)).toBeFocused();
      await tabTo(page, page.getByLabel(t.audience));
      await page.keyboard.press('Enter');
      for (const step of [3, 4]) {
        await expect(heading(page, t, step)).toBeFocused();
        await tabTo(page, page.getByRole('button', { name: t.next }));
        await page.keyboard.press('Enter');
      }
      await expect(heading(page, t, 5)).toBeFocused();
      await expect(page.getByLabel(t.email, { exact: true })).toHaveValue('ana@example.com');

      await tabTo(page, page.getByRole('button', { name: t.send }));
      await page.keyboard.press('Enter');

      const done = page.getByRole('region', { name: t.done });
      await expect(done).toBeFocused();
      await expect(page.getByRole('button', { name: t.next })).toBeHidden();
      expect(requests).toHaveLength(1);
      expect(requests[0]).toMatchObject({
        locale: lang,
        projectType: 'improve',
        assets: ['brand', 'domain'],
        audience: 'Neighbours',
        name: 'Ana',
        email: 'ana@example.com',
        turnstileToken: DUMMY_TOKEN,
        referenceCode: '',
      });
      expect(await page.evaluate((key) => localStorage.getItem(key), DRAFT_KEY)).toBeNull();

      // "Start over" empties the form and returns to step 1.
      await tabTo(page, page.getByRole('button', { name: t.restart }));
      await page.keyboard.press('Enter');
      await expect(heading(page, t, 1)).toBeFocused();
      await expect(page.getByRole('radio', { name: t.options.second })).not.toBeChecked();
    });

    test('restores the draft after a reload', async ({ page }) => {
      await openWizard(page, t);
      await tabIntoProjectTypes(page, t);
      await page.keyboard.press('Space');
      await tabTo(page, page.getByRole('button', { name: t.next }));
      await page.keyboard.press('Enter');
      await tabTo(page, page.getByLabel(t.business));
      await page.keyboard.type('A bakery with three shops.');
      await expect(page.getByText(t.saved)).toBeVisible();
      await expect
        .poll(() => page.evaluate((key) => localStorage.getItem(key) ?? '', DRAFT_KEY))
        .toContain('three shops');

      await page.reload();

      await expect(page.getByText(t.restored)).toBeVisible();
      await expect(page.getByText(t.step(2))).toBeVisible();
      await expect(page.getByLabel(t.business)).toHaveValue('A bakery with three shops.');
      await page.getByRole('button', { name: t.back }).click();
      await expect(page.getByRole('radio', { name: t.options.first })).toBeChecked();

      // Discarding empties the wizard and forgets the draft.
      await page.getByRole('button', { name: t.discard }).click();
      await expect(heading(page, t, 1)).toBeFocused();
      await expect(page.getByRole('radio', { name: t.options.first })).not.toBeChecked();
      await expect(page.getByText(t.restored)).toBeHidden();
      expect(await page.evaluate((key) => localStorage.getItem(key), DRAFT_KEY)).toBeNull();
    });
  });
}

test.describe('start wizard server errors', () => {
  const t = copy.es;

  test('keeps the answers and retries after a server error', async ({ page }) => {
    let attempts = 0;
    await page.route(actionRoute, (route) => {
      attempts += 1;
      return attempts === 1 ? failWithServerError(route) : succeed(route);
    });
    await openWizard(page, t);
    await fillToContact(page, t);
    await page.getByLabel(t.name, { exact: true }).fill('Ana');
    await page.getByLabel(t.email, { exact: true }).fill('ana@example.com');
    await page.getByRole('button', { name: t.send }).click();

    const alert = page.locator('[data-start-error]');
    await expect(alert).toBeVisible();
    await expect(alert).toContainText(t.alert);
    await expect(page.getByLabel(t.email, { exact: true })).toHaveValue('ana@example.com');

    await alert.getByRole('button', { name: t.retry }).click();
    await expect(page.getByRole('region', { name: t.done })).toBeFocused();
    expect(attempts).toBe(2);
  });

  test('sends the visitor back to the step of a server input error', async ({ page }) => {
    await page.route(actionRoute, (route) =>
      route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({
          type: 'AstroActionInputError',
          issues: [{ path: ['business'], message: 'businessTooShort' }],
        }),
      })
    );
    await openWizard(page, t);
    await fillToContact(page, t);
    await page.getByLabel(t.name, { exact: true }).fill('Ana');
    await page.getByLabel(t.email, { exact: true }).fill('ana@example.com');
    await page.getByRole('button', { name: t.send }).click();

    await expect(page.getByText(t.step(2))).toBeVisible();
    await expect(page.getByText(t.errors.business)).toBeVisible();
    await expect(page.getByLabel(t.business)).toBeFocused();
  });

  test('asks the visitor to wait after too many attempts', async ({ page }) => {
    await page.route(actionRoute, (route) =>
      route.fulfill({
        status: 429,
        contentType: 'application/json',
        body: JSON.stringify({
          type: 'AstroActionError',
          code: 'TOO_MANY_REQUESTS',
          status: 429,
          message: 'Too many submissions. Please wait a minute and try again.',
        }),
      })
    );
    await openWizard(page, t);
    await fillToContact(page, t);
    await page.getByLabel(t.name, { exact: true }).fill('Ana');
    await page.getByLabel(t.email, { exact: true }).fill('ana@example.com');
    await page.getByRole('button', { name: t.send }).click();

    await expect(page.locator('[data-start-error]')).toContainText(t.rateLimited);
  });

  test('shows input errors from the server under their field', async ({ page }) => {
    await page.route(actionRoute, (route) =>
      route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({
          type: 'AstroActionInputError',
          issues: [{ path: ['email'], message: 'emailInvalid' }],
        }),
      })
    );
    await openWizard(page, t);
    await fillToContact(page, t);
    await page.getByLabel(t.name, { exact: true }).fill('Ana');
    await page.getByLabel(t.email, { exact: true }).fill('ana@example.com');
    await page.getByRole('button', { name: t.send }).click();

    await expect(page.getByText(t.errors.email)).toBeVisible();
    await expect(page.locator('[data-start-error]')).toBeHidden();
  });
});

test.describe('start wizard verification', () => {
  test('shows a retry when the Turnstile script fails to load', async ({ page }) => {
    const t = copy.es;
    let available = false;
    await page.route(actionRoute, succeed);
    await page.goto(t.path);
    await page.route('https://challenges.cloudflare.com/**', (route) =>
      available
        ? route.fulfill({ contentType: 'text/javascript', body: TURNSTILE_STUB })
        : route.abort()
    );
    await expect(page.locator('[data-wizard-step]')).toBeVisible();
    await fillToContact(page, t);

    await expect(page.getByText('No se pudo cargar la verificación.')).toBeVisible();
    available = true;
    await page.getByRole('button', { name: 'Reintentar verificación' }).click();
    await expect(page.locator('[data-turnstile]')).toHaveAttribute('data-status', 'ready');
    await expect(page.getByText('No se pudo cargar la verificación.')).toBeHidden();
  });
});

test.describe('start wizard header', () => {
  test('omits the Start CTA on the Start page', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await openWizard(page, copy.es);
    await expect(
      page.getByRole('banner').getByRole('link', { name: 'Empezar un proyecto' })
    ).toHaveCount(0);
  });
});

test.describe('start wizard at 375px', () => {
  test.use({ viewport: { width: 375, height: 740 } });

  test('fits the screen on every step', async ({ page }) => {
    const t = copy.es;
    await page.route(actionRoute, succeed);
    await openWizard(page, t);
    const overflows = () =>
      page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);

    expect(await overflows()).toBe(false);
    await fillToContact(page, t);
    expect(await overflows()).toBe(false);
    const send = page.getByRole('button', { name: t.send });
    await send.scrollIntoViewIfNeeded();
    const box = await send.boundingBox();
    expect(box && box.x + box.width).toBeLessThanOrEqual(375);
    expect(box?.height).toBeGreaterThanOrEqual(44);
  });
});

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`start wizard accessibility (${colorScheme})`, () => {
    // The final, static state: no entrance tweens half-way through their fade.
    test.use({ colorScheme, reducedMotion: 'reduce' });

    async function expectNoViolations(page: Page) {
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(results.violations).toEqual([]);
    }

    // Playwright's Firefox crashes the page when it is driven after axe ran, or
    // when axe runs on a document whose Base UI radios were used or after the
    // action answered. So each state is audited last in its test, the last step
    // after a reload that restores it from the draft, and the success panel in
    // Chromium and WebKit only (`@no-firefox`, see playwright.config.ts).
    test('has no axe violations on step 1', async ({ page }) => {
      await openWizard(page, copy.es);
      await expect(heading(page, copy.es, 1)).toBeVisible();
      await expectNoViolations(page);
    });

    test('has no axe violations on the step 1 error', async ({ page }) => {
      const t = copy.es;
      await openWizard(page, t);
      await page.getByRole('button', { name: t.next }).click();
      await expect(page.getByText(t.errors.projectType)).toBeVisible();
      await expectNoViolations(page);
    });

    test('has no axe violations on the last step and its error', async ({ page }) => {
      const t = copy.es;
      await page.route(actionRoute, succeed);
      await openWizard(page, t);
      await fillToContact(page, t);
      await page.getByLabel(t.name, { exact: true }).fill('Ana');
      await page.getByLabel(t.email, { exact: true }).fill('ana@');
      await expect
        .poll(() => page.evaluate((key) => localStorage.getItem(key) ?? '', DRAFT_KEY))
        .toContain('ana@');
      await page.reload();
      await expect(heading(page, t, 5)).toBeVisible();
      await page.getByRole('button', { name: t.send }).click();
      await expect(page.getByText(t.errors.email)).toBeVisible();
      await expectNoViolations(page);
    });

    test('has no axe violations on the success panel', { tag: '@no-firefox' }, async ({ page }) => {
      const t = copy.es;
      await page.route(actionRoute, succeed);
      await openWizard(page, t);
      await page.evaluate(([key, draft]) => localStorage.setItem(key, draft), [
        DRAFT_KEY,
        JSON.stringify({
          version: 2,
          savedAt: Date.now(),
          step: 5,
          values: {
            projectType: 'new',
            business: 'A bakery in the old town.',
            assets: ['brand'],
            goal: 'More orders on weekdays.',
            name: 'Ana',
            email: 'ana@example.com',
          },
        }),
      ] as const);
      await page.reload();
      await expect(heading(page, t, 5)).toBeVisible();
      await page.getByRole('button', { name: t.send }).click();
      await expect(page.getByRole('region', { name: t.done })).toBeVisible();
      await expectNoViolations(page);
    });
  });
}
