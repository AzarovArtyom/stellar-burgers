import { expect, test } from '@playwright/test';

test.describe('add ingredients to constructor works correctly', function () {
  test.beforeEach(async ({ page }) => {
    await page.routeFromHAR('./tests/hars/ingredients.har', {
      url: '**/api/ingredients',
    });

    await page.goto('/');
  });

  test('добавляет булку и начинку в конструктор', async ({ page }) => {
    const bun = page.getByRole('listitem').filter({ hasText: 'Краторная булка N-200i' });

    await bun.getByRole('button', { name: 'Добавить' }).click();

    const filling = page
      .getByRole('listitem')
      .filter({ hasText: 'Говяжий метеорит (отбивная)' });

    await filling.getByRole('button', { name: 'Добавить' }).click();

    const constructor = page.locator('section').filter({
      has: page.getByRole('button', { name: 'Оформить заказ' }),
    });

    await expect(constructor.getByText('Краторная булка N-200i (верх)')).toBeVisible();
    await expect(constructor.getByText('Краторная булка N-200i (низ)')).toBeVisible();
    await expect(constructor.getByText('Говяжий метеорит (отбивная)')).toBeVisible();
  });
});

test.describe('ingredient modal works correctly', function () {
  test.beforeEach(async ({ page }) => {
    await page.routeFromHAR('./tests/hars/ingredients.har', {
      url: '**/api/ingredients',
    });

    await page.goto('/');
  });

  test('opens ingredient modal and closes it by close button', async ({ page }) => {
    await page.getByRole('link', { name: /Краторная булка N-200i/ }).click();

    await expect(
      page.getByRole('heading', { name: 'Детали ингредиента' })
    ).toBeVisible();

    await expect(
      page.getByRole('heading', { name: 'Краторная булка N-200i' })
    ).toBeVisible();

    await expect(
      page.locator('#modals').getByText('420', { exact: true })
    ).toBeVisible();

    await expect(page.locator('#modals').getByText('80', { exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Закрыть' }).click();

    await expect(
      page.getByRole('heading', { name: 'Детали ингредиента' })
    ).not.toBeVisible();
  });

  test('closes ingredient modal by overlay click', async ({ page }) => {
    await page.getByRole('link', { name: /Краторная булка N-200i/ }).click();

    await expect(
      page.getByRole('heading', { name: 'Детали ингредиента' })
    ).toBeVisible();

    await page.locator('[class*="overlay"]').click({
      position: { x: 10, y: 10 },
    });

    await expect(
      page.getByRole('heading', { name: 'Детали ингредиента' })
    ).not.toBeVisible();
  });
});

test.describe('order creation works correctly', function () {
  test('order can be created and constructor is cleared', async ({ page, context }) => {
    await page.routeFromHAR('./tests/hars/ingredients.har', {
      url: '**/api/ingredients',
    });

    await page.routeFromHAR('./tests/hars/order.har', {
      url: '**/api/auth/user',
    });

    await page.routeFromHAR('./tests/hars/order.har', {
      url: '**/api/orders',
    });

    await context.addCookies([
      {
        name: 'accessToken',
        value: 'Bearer test-access-token',
        url: 'http://127.0.0.1:4000',
      },
    ]);

    await page.addInitScript(() => {
      localStorage.setItem('refreshToken', 'test-refresh-token');
    });

    await page.goto('/');

    const bun = page.getByRole('listitem').filter({
      hasText: 'Краторная булка N-200i',
    });

    await bun.getByRole('button', { name: 'Добавить' }).click();

    const filling = page
      .getByRole('listitem')
      .filter({ hasText: 'Говяжий метеорит (отбивная)' });

    await filling.getByRole('button', { name: 'Добавить' }).click();

    const orderResponsePromise = page.waitForResponse(
      (response) =>
        response.url().endsWith('/api/orders') && response.request().method() === 'POST'
    );

    await page.getByRole('button', { name: 'Оформить заказ' }).click();

    const orderResponse = await orderResponsePromise;

    expect(orderResponse.status()).toBe(200);

    await expect(
      page.locator('#modals').getByText('12345', { exact: true })
    ).toBeVisible();

    const constructor = page.locator('section').filter({
      has: page.getByRole('button', { name: 'Оформить заказ' }),
    });

    await expect(constructor.getByText('Выберите булки', { exact: true })).toHaveCount(
      2
    );

    await expect(
      constructor.getByText('Выберите начинку', { exact: true })
    ).toBeVisible();
  });
});
