import { expect, test } from '@playwright/test';

import type { Locator, Page } from '@playwright/test';

const addIngredient = async (page: Page, name: string): Promise<void> => {
  const ingredient = page.getByRole('listitem').filter({ hasText: name });

  await ingredient.getByRole('button', { name: 'Добавить' }).click();
};

const getConstructor = (page: Page): Locator =>
  page.locator('section').filter({
    has: page.getByRole('button', { name: 'Оформить заказ' }),
  });

const getModals = (page: Page): Locator => page.locator('#modals');

test.beforeEach(async ({ page }) => {
  await page.routeFromHAR('./tests/hars/api.har', {
    url: '**/api/**',
    notFound: 'abort',
  });
});

test.describe('burger constructor works correctly', function () {
  test('adds a bun and filling to the constructor', async ({ page }) => {
    await page.goto('/');

    const constructor = getConstructor(page);

    await expect(
      constructor.getByText('Краторная булка N-200i (верх)')
    ).not.toBeVisible();

    await expect(
      constructor.getByText('Краторная булка N-200i (низ)')
    ).not.toBeVisible();

    await expect(constructor.getByText('Говяжий метеорит (отбивная)')).not.toBeVisible();

    await addIngredient(page, 'Краторная булка N-200i');
    await addIngredient(page, 'Говяжий метеорит (отбивная)');

    await expect(constructor.getByText('Краторная булка N-200i (верх)')).toBeVisible();

    await expect(constructor.getByText('Краторная булка N-200i (низ)')).toBeVisible();

    await expect(constructor.getByText('Говяжий метеорит (отбивная)')).toBeVisible();
  });
});

test.describe('ingredient modal works correctly', function () {
  test('opens the ingredient modal and closes it with the close button', async ({
    page,
  }) => {
    await page.goto('/');

    const modals = getModals(page);

    await expect(modals).toBeEmpty();

    await page.getByRole('link', { name: /Краторная булка N-200i/ }).click();

    await expect(
      modals.getByRole('heading', { name: 'Детали ингредиента' })
    ).toBeVisible();

    await expect(
      modals.getByRole('heading', { name: 'Краторная булка N-200i' })
    ).toBeVisible();

    await expect(modals.getByText('420', { exact: true })).toBeVisible();

    await expect(modals.getByText('80', { exact: true })).toBeVisible();

    await modals.getByRole('button', { name: 'Закрыть' }).click();

    await expect(modals).toBeEmpty();
  });

  test('closes the ingredient modal by clicking the overlay', async ({ page }) => {
    await page.goto('/');

    const modals = getModals(page);

    await expect(modals).toBeEmpty();

    await page.getByRole('link', { name: /Краторная булка N-200i/ }).click();

    await expect(
      modals.getByRole('heading', { name: 'Детали ингредиента' })
    ).toBeVisible();

    await modals.getByTestId('modal-overlay').click({
      position: { x: 10, y: 10 },
    });

    await expect(modals).toBeEmpty();
  });
});

test.describe('order creation works correctly', function () {
  test('creates an order and clears the constructor', async ({
    page,
    context,
    baseURL,
  }) => {
    await context.addCookies([
      {
        name: 'accessToken',
        value: 'Bearer test-access-token',
        url: baseURL!,
      },
    ]);

    await page.addInitScript(() => {
      localStorage.setItem('refreshToken', 'test-refresh-token');
    });

    await page.goto('/');

    const modals = getModals(page);
    const constructor = getConstructor(page);

    await expect(modals).toBeEmpty();

    await addIngredient(page, 'Краторная булка N-200i');
    await addIngredient(page, 'Говяжий метеорит (отбивная)');

    await expect(constructor.getByText('Краторная булка N-200i (верх)')).toBeVisible();

    await expect(constructor.getByText('Краторная булка N-200i (низ)')).toBeVisible();

    await expect(constructor.getByText('Говяжий метеорит (отбивная)')).toBeVisible();

    await expect(modals).toBeEmpty();

    const orderResponsePromise = page.waitForResponse(
      (response) =>
        response.url().endsWith('/api/orders') && response.request().method() === 'POST'
    );

    await page.getByRole('button', { name: 'Оформить заказ' }).click();

    await orderResponsePromise;

    await expect(modals.getByText('12345', { exact: true })).toBeVisible();

    await expect(constructor.getByText('Выберите булки', { exact: true })).toHaveCount(
      2
    );

    await expect(
      constructor.getByText('Выберите начинку', { exact: true })
    ).toBeVisible();
  });
});
