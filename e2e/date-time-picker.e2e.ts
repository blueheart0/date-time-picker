import { expect, test } from "@playwright/test";

test.describe("DateTimePicker real-browser E2E", () => {
  test("popover selection, keyboard time input, confirm, and clear work without console errors", async ({
    page
  }) => {
    const errors: string[] = [];
    page.on("pageerror", err => errors.push(err.message));
    page.on("console", msg => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    await page.goto("/");

    const trigger = page.locator('[data-slot="date-time-picker-trigger"]').first();
    await expect(trigger).toBeVisible();
    await trigger.click();

    const popover = page.locator('[data-slot="popover-content"]').first();
    await expect(popover).toBeVisible();
    await expect(popover).toHaveClass(/dtp-theme-ocean/);

    // Select day 20 in calendar
    await popover
      .locator('[data-slot="calendar-day-button"]', { hasText: /^20$/ })
      .first()
      .click();

    // Focus hour input and type "09"
    const hourInput = popover.getByRole("textbox", { name: /hour/i }).first();
    await hourInput.click();
    await hourInput.fill("09");
    await hourInput.press("Enter");

    // Confirm selection
    await popover.getByRole("button", { name: /^confirm$/i }).click();
    await expect(popover).toBeHidden();

    const selectedMeta = page.locator(".hero-demo-meta strong").first();
    await expect(selectedMeta).toContainText("2026-05-20");

    // Clear value via clear button
    const clearBtn = page.getByRole("button", { name: /clear/i }).first();
    await clearBtn.click();
    await expect(selectedMeta).toHaveText("null");

    expect(errors).toEqual([]);
  });

  test("dialog mode opens modal overlay and closes on Escape", async ({ page }) => {
    await page.goto("/");

    const modeGroup = page.getByRole("group", { name: "Mode" });
    await modeGroup.getByRole("button", { name: /^dialog$/i }).click();

    const trigger = page.locator('[data-slot="date-time-picker-trigger"]').first();
    await trigger.click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("editable DateTimeField and seconds toggle update value via keyboard", async ({
    page
  }) => {
    await page.goto("/");

    await page.getByLabel("Seconds").check();
    await page.getByLabel("Editable Field").check();

    const field = page.locator('[data-slot="date-time-field"]').first();
    await expect(field).toBeVisible();

    const secondInput = field.getByRole("textbox", { name: /^sec$/i });
    await expect(secondInput).toBeVisible();
    await secondInput.focus();
    await page.keyboard.press("ArrowUp");

    const selectedMeta = page.locator(".hero-demo-meta strong").first();
    await expect(selectedMeta).toContainText(":01");
  });

  test("DateTimeRangePicker applies preset and confirms range", async ({ page }) => {
    await page.goto("/");

    const modeGroup = page.getByRole("group", { name: "Mode" });
    await modeGroup.getByRole("button", { name: /^range$/i }).click();

    const rangeTrigger = page
      .locator('[data-slot="date-time-range-picker-trigger"]')
      .first();
    await expect(rangeTrigger).toBeVisible();
    await rangeTrigger.click();

    const popover = page.locator('[data-slot="popover-content"]').first();
    await expect(popover).toBeVisible();

    await popover.getByRole("button", { name: /^today$/i }).click();
    await popover.getByRole("button", { name: /^confirm$/i }).click();
    await expect(popover).toBeHidden();

    const selectedMeta = page.locator(".hero-demo-meta strong").first();
    await expect(selectedMeta).toHaveText("2026-05-15 00:00 → 2026-05-15 23:59");
  });

  test("Interactive Theme Studio and dark mode apply design attributes and CSS tokens", async ({
    page
  }) => {
    await page.goto("/");

    // Toggle Dark scheme
    await page.getByRole("button", { name: /^dark$/i }).click();
    await expect(page.locator("html")).toHaveClass(/dark/);

    // Configure Theme Studio controls
    const variantGroup = page.getByRole("group", { name: "Variant" });
    await variantGroup.getByRole("button", { name: "glass" }).click();

    const shapeGroup = page.getByRole("group", { name: "Day shape" });
    await shapeGroup.getByRole("button", { name: "circle" }).click();

    const orientGroup = page.getByRole("group", { name: "Orientation" });
    await orientGroup.getByRole("button", { name: "col" }).click();

    const themeSection = page.locator("section", { has: page.locator("#theming-title") });
    await themeSection.getByRole("button", { name: /midnight/i }).click();

    const panel = themeSection.locator('[data-slot="date-time-picker-panel"]');
    await expect(panel).toHaveAttribute("data-variant", "glass");
    await expect(panel).toHaveAttribute("data-day-shape", "circle");
    await expect(panel).toHaveAttribute("data-orientation", "vertical");
    await expect(panel).toHaveClass(/dtp-theme-midnight/);

    // Verify real computed circle border-radius on a day button
    const dayBtn = panel.locator('[data-slot="calendar-day-button"]').first();
    const borderRadius = await dayBtn.evaluate(
      el => getComputedStyle(el).borderTopLeftRadius
    );
    expect(Number.parseFloat(borderRadius)).toBeGreaterThanOrEqual(999);
  });

  test("bilingual routing, docs navigation, and shadcn registry endpoints work", async ({
    page,
    request
  }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "한국어" }).click();
    await expect(page).toHaveURL(/\/ko\/?$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "ko");

    await page.locator(".site-nav-link", { hasText: "문서" }).click();
    await expect(page).toHaveURL(/\/ko\/docs\/api\/?$/);
    await expect(page.locator(".doc-header h1")).toBeVisible();

    const indexRes = await request.get("/r/registry.json");
    expect(indexRes.status()).toBe(200);
    const indexJson = await indexRes.json();
    expect(indexJson.$schema).toBe("https://ui.shadcn.com/schema/registry.json");
    expect(indexJson.items.length).toBeGreaterThanOrEqual(4);

    const itemRes = await request.get("/r/date-time-picker.json");
    expect(itemRes.status()).toBe(200);
    const itemJson = await itemRes.json();
    expect(itemJson.$schema).toBe("https://ui.shadcn.com/schema/registry-item.json");
    expect(itemJson.name).toBe("date-time-picker");
    expect(itemJson.files.length).toBeGreaterThanOrEqual(10);
  });
});
