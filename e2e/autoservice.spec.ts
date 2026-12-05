import { expect, test } from "@playwright/test";

test.describe("Vektor Auto E2E", () => {
  test("1. Главная витрина: Hero-видео, скрытые ссылки и калькулятор UZS", async ({
    page,
  }) => {
    await page.goto("/");

    const videoSource = page.locator(
      'video source[src="/videos/hero-tashkent.mp4"]',
    );
    await expect(videoSource).toHaveCount(1);

    await expect(page.locator('header a[href="/admin"]')).toHaveCount(0);
    await expect(page.locator('header a[href="/tma"]')).toHaveCount(0);
    await expect(page.locator('footer a[href="/admin"]')).toHaveCount(0);
    await expect(page.locator('footer a[href="/tma"]')).toHaveCount(0);

    const servicesSection = page.locator("#services");
    await servicesSection.scrollIntoViewIfNeeded();
    await expect(servicesSection).toContainText("сум");

    await servicesSection
      .getByRole("radio", { name: /Кроссовер \/ SUV/i })
      .click();
    await servicesSection
      .getByRole("button", { name: "Добавить" })
      .first()
      .click();

    await expect(servicesSection).toContainText("В смете");
    await expect(servicesSection).toContainText("Итого по работам");
  });

  test("2. Форма обратной связи с маской +998 (XX) XXX-XX-XX", async ({
    page,
  }) => {
    await page.goto("/");

    const booking = page.locator("#booking");
    await booking.scrollIntoViewIfNeeded();

    await page.locator("#booking-name").fill("E2E Клиент");
    await page.locator("#booking-phone").fill("901234567");
    await expect(page.locator("#booking-phone")).toHaveValue(
      "+998 (90) 123-45-67",
    );

    await page.locator("#booking-car").fill("Chevrolet Malibu 2 E2E");
    await booking
      .getByRole("button", { name: "Записаться на сервис" })
      .click();

    await expect(
      booking.getByText("Заявка принята в работу"),
    ).toBeVisible();
  });

  test("3. Фиксированный AI-ассистент: ответы из БД и чистый UI", async ({
    page,
  }) => {
    await page.goto("/");

    await page
      .getByRole("button", { name: "Открыть AI-ассистента" })
      .click();

    const chatDialog = page.locator(
      'section[aria-label="Чат с AI-ассистентом Vektor Auto"]',
    );
    await expect(chatDialog).toBeVisible();

    await chatDialog
      .getByRole("button", { name: "Сколько стоит замена масла?" })
      .click();

    await expect(chatDialog).toContainText("280 000 сум");
    await expect(chatDialog).not.toContainText("База знаний");
    await expect(
      chatDialog.locator('button[aria-label="Редактировать сообщение"]'),
    ).toHaveCount(0);
    await expect(
      chatDialog.locator('button[aria-label="Удалить сообщение"]'),
    ).toHaveCount(0);

    await chatDialog
      .getByLabel("Вопрос AI-ассистенту")
      .fill("Есть ли диагностика рулевой рейки?");
    await chatDialog.getByRole("button", { name: "Отправить вопрос" }).click();

    await expect(chatDialog).toContainText("рулевой рейки", { timeout: 15000 });
  });

  test("4. Скрытая админ-панель (/admin): вход, Q&A CRUD и очистка тестовой заявки", async ({
    page,
  }) => {
    await page.goto("/admin");

    const username = process.env.ADMIN_USERNAME || "admin";
    const password = process.env.ADMIN_PASSWORD || "vektor-admin-2026";

    await page.locator("#admin-login").fill(username);
    await page.locator("#admin-pass").fill(password);
    await page.getByRole("button", { name: "Войти в панель" }).click();

    await expect(
      page.getByRole("heading", { name: /База знаний Q&A/i }),
    ).toBeVisible();

    await page.locator("#qa-question").fill("E2E тестовый вопрос?");
    await page.locator("#qa-answer").fill("E2E тестовый ответ 100 000 сум");
    await page.getByRole("button", { name: "Добавить в базу" }).click();

    const createdCard = page
      .locator("div.border", { hasText: "E2E тестовый вопрос?" })
      .filter({
        has: page.locator('button[aria-label="Удалить запись Q&A"]'),
      })
      .first();
    await expect(createdCard).toBeVisible();
    await createdCard.locator('button[aria-label="Удалить запись Q&A"]').click();
    await expect(
      page.getByText("E2E тестовый вопрос?"),
    ).toHaveCount(0);

    await page.getByRole("button", { name: /Заявки/i }).click();
    const e2eBookingCard = page
      .locator("div.border", { hasText: "Chevrolet Malibu 2 E2E" })
      .filter({
        has: page.locator('button[aria-label="Удалить заявку"]'),
      })
      .first();
    await expect(e2eBookingCard).toBeVisible();
    await e2eBookingCard.locator('button[aria-label="Удалить заявку"]').click();
    await expect(page.getByText("Chevrolet Malibu 2 E2E")).toHaveCount(0);

    await page.getByRole("button", { name: /Услуги \(UZS\)/i }).click();
    await expect(
      page.getByText("Замена моторного масла и фильтра"),
    ).toBeVisible();

    await page.getByRole("button", { name: /Контент/i }).click();
    await expect(page.locator("#content-brand_name")).toBeVisible();
  });

  test("5. Telegram Mini App (/tma): каталог UZS, маска +998 и чат", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/tma");

    await expect(
      page.getByRole("banner").getByText("Ташкент · цены в сум"),
    ).toBeVisible();
    await page.getByRole("button", { name: "Выбрать" }).first().click();
    await page.getByRole("button", { name: "Перейти к записи" }).click();

    await page.locator("#tma-phone").fill("901234567");
    await expect(page.locator("#tma-phone")).toHaveValue(
      "+998 (90) 123-45-67",
    );

    await page.getByRole("button", { name: "Ассистент" }).click();
    await expect(page.locator('input[placeholder="Ваш вопрос..."]')).toBeVisible();
  });
});
