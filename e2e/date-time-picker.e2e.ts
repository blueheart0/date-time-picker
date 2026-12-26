import { expect, test, type Locator, type Page } from "@playwright/test";

/** The playground picker; the Theme Studio renders its own panel further down. */
function playground(page: Page) {
  const preview = page.locator(".hero-demo-preview");
  return {
    wrapper: preview.locator('[data-slot="date-time-picker"]'),
    trigger: preview.locator('[data-slot="date-time-picker-trigger"]'),
    clear: preview.locator('[data-slot="date-time-picker-clear"]')
  };
}

function dayButton(scope: Locator, isoDay: string) {
  return scope.locator(
    `[data-slot="calendar-day-button"][data-day="${isoDay}"]`
  );
}

/** Confirm is the last footer button in every language. */
function confirmButton(scope: Locator) {
  return scope
    .locator('[data-slot="date-time-picker-footer"] button')
    .last();
}

async function centerX(locator: Locator): Promise<number> {
  const box = await locator.boundingBox();
  expect(box).not.toBeNull();
  return box!.x + box!.width / 2;
}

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

  test("editable field commits sequential typing and advances to the next segment", async ({ page }) => {
    await page.goto("/");
    await page.getByLabel("Editable Field").check();

    const field = page.locator('[data-slot="date-time-field"]').first();
    const month = field.getByRole("textbox", { name: "Month" });
    const day = field.getByRole("textbox", { name: "Day" });
    const selected = page.locator(".hero-demo-meta strong").first();

    await month.focus();
    await month.pressSequentially("0");
    await expect(month).toHaveValue("0");
    await expect(selected).toContainText("2026-05-15");
    await month.pressSequentially("6");
    await expect(day).toBeFocused();
    await day.pressSequentially("24");
    await expect(field.getByRole("textbox", { name: "Hour" })).toBeFocused();
    await expect(selected).toContainText("2026-06-24");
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

  test("range dates and end time can be selected by keyboard with live summary updates", async ({ page }) => {
    await page.clock.setFixedTime(new Date(2026, 4, 15, 10));
    await page.goto("/");
    await page.getByRole("group", { name: "Mode" }).getByRole("button", { name: "Range", exact: true }).press("Enter");

    const preview = page.locator(".hero-demo-preview");
    const trigger = preview.locator('[data-slot="date-time-range-picker-trigger"]');
    await preview.getByRole("button", { name: /clear/i }).press("Enter");
    await trigger.press("Enter");
    const popover = page.locator('[data-slot="popover-content"]');
    const summary = popover.getByTestId("datetime-range-summary");
    await expect(summary).toHaveAttribute("aria-live", "polite");
    await expect(summary).toHaveAttribute("aria-atomic", "true");
    await expect(summary).toHaveText("- → -");

    await dayButton(popover, "2026-05-15").press("Enter");
    await expect(summary).not.toHaveText("- → -");
    const startSummary = await summary.innerText();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await expect(dayButton(popover, "2026-05-17")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(summary).not.toHaveText(startSummary);

    const tabs = popover.getByRole("tablist");
    const start = tabs.getByRole("tab", { name: "Start" });
    const end = tabs.getByRole("tab", { name: "End" });
    await start.press("ArrowRight");
    await expect(end).toBeFocused();
    await expect(end).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("Tab");
    const hour = popover.getByRole("tabpanel", { name: "End" }).getByRole("textbox", { name: "Hour" });
    await expect(hour).toBeFocused();
    const beforeTimeChange = await summary.innerText();
    await page.keyboard.press("ArrowUp");
    await expect(summary).not.toHaveText(beforeTimeChange);

    await confirmButton(popover).press("Enter");
    await expect(popover).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(page.locator(".hero-demo-meta strong").first()).toHaveText(
      "2026-05-15 10:00 → 2026-05-17 11:00"
    );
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

  test("Arabic RTL Umm al-Qura calendar mirrors layout and confirms a Hijri date", async ({
    page
  }) => {
    const errors: string[] = [];
    page.on("pageerror", err => errors.push(err.message));

    await page.goto("/");
    const { wrapper, trigger, clear } = playground(page);

    // LTR baseline: the clear button sits on the right.
    expect(await centerX(clear)).toBeGreaterThan(await centerX(trigger));

    await page.getByTestId("demo-locale-select").selectOption("arSA");
    await page
      .getByTestId("demo-calendar-select")
      .selectOption("islamic-umalqura");
    await page.getByTestId("demo-numerals-select").selectOption("arab");

    await expect(wrapper).toHaveAttribute("dir", "rtl");
    expect(await centerX(clear)).toBeLessThan(await centerX(trigger));

    const before = await trigger.innerText();
    await trigger.click();

    const popover = page.locator('[data-slot="popover-content"]');
    await expect(popover).toBeVisible();
    await expect(popover).toHaveAttribute("dir", "rtl");
    await expect(
      popover.locator('[data-slot="time-picker-inputs"] > div').first()
    ).toHaveAttribute("dir", "ltr");

    // 2026-05-15 is a Friday.
    await expect(dayButton(popover, "2026-05-15")).toHaveAttribute(
      "data-weekend",
      "true"
    );
    await expect(dayButton(popover, "2026-05-16")).toHaveAttribute(
      "data-weekend",
      "true"
    );
    await expect(dayButton(popover, "2026-05-17")).not.toHaveAttribute(
      "data-weekend",
      "true"
    );

    await dayButton(popover, "2026-05-10").click();

    // Arabic-Indic digits typed into the time inputs (the value is PM).
    const hourInput = popover.getByRole("textbox", {
      name: "ساعة",
      exact: true
    });
    const minuteInput = popover.getByRole("textbox", {
      name: "دقيقة",
      exact: true
    });
    await hourInput.fill("١٠");
    await minuteInput.fill("٤٥");
    await expect(
      popover.getByRole("button", { name: "45دقيقة" })
    ).toHaveAttribute("aria-pressed", "true");
    await minuteInput.fill("٣٠");
    await expect(
      popover.getByRole("button", { name: "30دقيقة" })
    ).toHaveAttribute("aria-pressed", "true");
    await expect(hourInput).toHaveValue("10");

    await confirmButton(popover).click();
    await expect(popover).toBeHidden();

    await expect(trigger).not.toHaveText(before);
    await expect(trigger).toContainText("١٤٤٧");
    await expect(page.locator(".hero-demo-meta strong")).toContainText(
      "2026-05-10 22:30"
    );
    expect(errors).toEqual([]);
  });

  test("Persian RTL Solar Hijri calendar navigates months and confirms", async ({
    page
  }) => {
    const errors: string[] = [];
    page.on("pageerror", err => errors.push(err.message));

    await page.goto("/");
    const { wrapper, trigger } = playground(page);

    await page.getByTestId("demo-locale-select").selectOption("faIR");
    await page.getByTestId("demo-calendar-select").selectOption("persian");
    await expect(wrapper).toHaveAttribute("dir", "rtl");

    const before = await trigger.innerText();
    await trigger.click();

    const popover = page.locator('[data-slot="popover-content"]');
    await expect(popover).toHaveAttribute("dir", "rtl");
    await expect(dayButton(popover, "2026-05-15")).toHaveAttribute(
      "data-weekend",
      "true"
    );
    await expect(dayButton(popover, "2026-05-16")).not.toHaveAttribute(
      "data-weekend",
      "true"
    );

    // Ordibehesht 1405 -> Khordad 1405.
    await popover.locator(".rdp-button_next").click();
    await dayButton(popover, "2026-06-01").click();
    await confirmButton(popover).click();
    await expect(popover).toBeHidden();

    await expect(trigger).not.toHaveText(before);
    await expect(trigger).toContainText("۱۴۰۵");
    const clipped = await trigger
      .locator("span.truncate")
      .evaluate(el => el.scrollWidth > el.clientWidth);
    expect(clipped).toBe(false);
    await expect(page.locator(".hero-demo-meta strong")).toContainText(
      "2026-06-01"
    );
    expect(errors).toEqual([]);
  });

  test("Japanese era calendar shows ISO week numbers and confirms", async ({
    page
  }) => {
    const errors: string[] = [];
    page.on("pageerror", err => errors.push(err.message));

    await page.goto("/");
    const { trigger } = playground(page);

    await page.getByTestId("demo-locale-select").selectOption("ja");
    await page.getByTestId("demo-calendar-select").selectOption("japanese");
    await page.getByTestId("demo-week-number-toggle").check();

    await trigger.click();
    const popover = page.locator('[data-slot="popover-content"]');
    await expect(popover).toBeVisible();
    await expect(popover.locator(".rdp-week_number").first()).toBeVisible();
    await expect(
      popover
        .locator(".rdp-caption_label")
        .filter({ hasText: /令和|Reiwa/ })
    ).toBeVisible();

    await dayButton(popover, "2026-05-20").click();
    await confirmButton(popover).click();
    await expect(popover).toBeHidden();

    await expect(trigger).toContainText(/令和|Reiwa/);
    await expect(page.locator(".hero-demo-meta strong")).toContainText(
      "2026-05-20"
    );
    expect(errors).toEqual([]);
  });

  test("motion presets apply to the popover and month transitions follow direction", async ({
    page
  }) => {
    const errors: string[] = [];
    page.on("pageerror", err => errors.push(err.message));
    page.on("console", msg => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    await page.goto("/");
    const { trigger } = playground(page);
    const motionSelect = page.getByTestId("demo-motion-select");
    const popover = page.locator('[data-slot="popover-content"]');
    const grid = popover.locator('[data-slot="calendar-month-grid"]');

    await motionSelect.selectOption("spring");
    const before = await trigger.innerText();
    await trigger.click();

    await expect(popover).toHaveAttribute("data-motion", "spring");
    await expect(popover).toHaveClass(/dtp-motion-spring/);
    await expect(popover).toHaveCSS("animation-name", /dtp-popover-in/);

    await popover.locator(".rdp-button_next").click();
    await expect(grid).toHaveAttribute("data-month-transition", /^forward-/);
    await expect(grid).toHaveCSS("animation-name", /^dtp-month-forward-/);

    await popover.locator(".rdp-button_previous").click();
    await expect(grid).toHaveAttribute("data-month-transition", /^backward-/);
    await expect(grid).toHaveCSS("animation-name", /^dtp-month-backward-/);

    await dayButton(popover, "2026-05-20").click();
    await confirmButton(popover).click();
    await expect(popover).toBeHidden();
    await expect(trigger).not.toHaveText(before);
    await expect(page.locator(".hero-demo-meta strong")).toContainText(
      "2026-05-20"
    );

    await motionSelect.selectOption("none");
    await trigger.click();
    await expect(popover).toHaveAttribute("data-motion", "none");
    await expect(popover).toHaveClass(/dtp-motion-none/);
    await expect(popover).toHaveCSS("animation-name", "none");
    expect(errors).toEqual([]);
  });

  test("prefers-reduced-motion removes spatial motion and still commits a value", async ({
    page
  }) => {
    const errors: string[] = [];
    page.on("pageerror", err => errors.push(err.message));
    page.on("console", msg => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const { trigger } = playground(page);

    // Spring is the strongest preset, so it must be neutralized too.
    await page.getByTestId("demo-motion-select").selectOption("spring");
    await trigger.click();

    const popover = page.locator('[data-slot="popover-content"]');
    await expect(popover).toBeVisible();
    await expect(popover).toHaveCSS("animation-name", "dtp-fade-in");
    await expect(popover).toHaveCSS("opacity", "1");

    await popover.locator(".rdp-button_next").click();
    const grid = popover.locator('[data-slot="calendar-month-grid"]');
    await expect(grid).toHaveAttribute("data-month-transition", /^forward-/);
    await expect(grid).toHaveCSS("animation-name", "none");

    await dayButton(popover, "2026-06-10").click();
    await expect(popover).toHaveCSS("opacity", "1");
    await confirmButton(popover).click();
    await expect(popover).toBeHidden();

    await expect(page.locator(".hero-demo-meta strong")).toContainText(
      "2026-06-10"
    );
    expect(errors).toEqual([]);
  });

  test("sliding pill indicators and live range hover preview band", async ({
    page
  }) => {
    const errors: string[] = [];
    page.on("pageerror", err => errors.push(err.message));
    page.on("console", msg => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    // A cleared range opens on the current month at the current time.
    await page.clock.setFixedTime(new Date(2026, 4, 15, 10, 0));
    await page.goto("/");

    await page.getByTestId("demo-motion-select").selectOption("spring");
    await page
      .getByRole("group", { name: "Mode" })
      .getByRole("button", { name: /^range$/i })
      .click();

    const preview = page.locator(".hero-demo-preview");
    await preview.locator('[data-slot="date-time-picker-clear"]').click();
    await preview
      .locator('[data-slot="date-time-range-picker-trigger"]')
      .click();

    const popover = page.locator('[data-slot="popover-content"]');
    await expect(popover).toBeVisible();

    await dayButton(popover, "2026-05-11").click();
    await dayButton(popover, "2026-05-20").hover();

    await expect(dayButton(popover, "2026-05-15")).toHaveAttribute(
      "data-range-preview",
      "true"
    );
    await expect(dayButton(popover, "2026-05-20")).toHaveAttribute(
      "data-range-preview-end",
      "true"
    );

    const tabs = popover.locator('[data-slot="range-tabs"]');
    await expect(tabs).toHaveAttribute("data-active-index", "0");
    await tabs.getByRole("tab").nth(1).click();
    await expect(tabs).toHaveAttribute("data-active-index", "1");

    const meridiem = popover.locator('[data-slot="time-picker-meridiem"]');
    await expect(meridiem).toHaveAttribute("data-active-index", "0");
    await meridiem.getByRole("button").nth(1).click();
    await expect(meridiem).toHaveAttribute("data-active-index", "1");
    await meridiem.getByRole("button").nth(0).click();
    await expect(meridiem).toHaveAttribute("data-active-index", "0");

    expect(errors).toEqual([]);
  });

  test("mobile dialog uses sheet motion and honors an inline duration override", async ({
    page
  }) => {
    const errors: string[] = [];
    page.on("pageerror", err => errors.push(err.message));
    page.on("console", msg => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    await page
      .getByRole("group", { name: "Mode" })
      .getByRole("button", { name: /^dialog$/i })
      .click();
    await page.getByTestId("demo-motion-select").selectOption("spring");
    await playground(page).trigger.click();

    const dialog = page.locator('[data-slot="dialog-content"]');
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute("data-motion", "spring");
    await expect(dialog).toHaveCSS("animation-name", /dtp-sheet-in/);
    await expect(dialog).toHaveCSS("animation-duration", "0.26s, 0.26s");

    // The playground has no duration control, so set the inline token directly.
    await dialog.evaluate(el =>
      el.style.setProperty("--dtp-motion-duration", "360ms")
    );
    await expect(dialog).toHaveCSS("animation-duration", "0.36s, 0.36s");

    await dayButton(dialog, "2026-05-20").click();
    await confirmButton(dialog).click();
    await expect(dialog).toBeHidden();

    await expect(page.locator(".hero-demo-meta strong")).toContainText(
      "2026-05-20"
    );
    expect(errors).toEqual([]);
  });
});
