import { expect, test } from "@playwright/test";

const UUID_V4_LOWER_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const UUID_V4_UPPER_NO_HYPHENS_REGEX =
  /^[0-9A-F]{12}4[0-9A-F]{3}[89AB][0-9A-F]{15}$/;

test("has title", async ({ page }) => {
  await page.goto("/DeveloperHelpTool/uuid/");
  await expect(page).toHaveTitle(
    /Developer Help Tool - UUID \/ Random Token Generator Tool/,
  );
});

test("generates 5 lowercase UUID v4 items initially", async ({ page }) => {
  await page.goto("/DeveloperHelpTool/uuid/");

  await expect(page.getByRole("tab", { name: "UUID v4" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(page.getByText("Generated Results (5)")).toBeVisible();

  const items = page.locator("#resultList li span.font-monospace");
  await expect(items).toHaveCount(5);

  const values = await items.allTextContents();
  for (const value of values) {
    expect(value).toMatch(UUID_V4_LOWER_REGEX);
  }
});

test("generates UUIDs with custom count, uppercase, and no hyphens", async ({ page }) => {
  await page.goto("/DeveloperHelpTool/uuid/");

  await page.fill("#uuidCount", "3");
  await page.check("#uuidUppercase");
  await page.check("#uuidNoHyphens");
  await page.click("#generateUuidBtn");

  await expect(page.getByText("Generated Results (3)")).toBeVisible();

  const items = page.locator("#resultList li span.font-monospace");
  await expect(items).toHaveCount(3);

  const values = await items.allTextContents();
  for (const value of values) {
    expect(value).toMatch(UUID_V4_UPPER_NO_HYPHENS_REGEX);
  }
});

test("switches to Random Token tab and generates tokens with selected options", async ({ page }) => {
  await page.goto("/DeveloperHelpTool/uuid/");

  await page.getByRole("tab", { name: "Random Token" }).click();
  await expect(page.getByRole("tab", { name: "Random Token" })).toHaveAttribute(
    "aria-selected",
    "true",
  );

  // Default: 5 tokens of length 32 with A-Z, a-z, 0-9
  const items = page.locator("#resultList li span.font-monospace");
  await expect(items).toHaveCount(5);
  for (const value of await items.allTextContents()) {
    expect(value).toMatch(/^[A-Za-z0-9]{32}$/);
  }

  // Change length to 16, count to 4, numbers only
  await page.fill("#tokenLength", "16");
  await page.fill("#tokenCount", "4");
  await page.uncheck("#tokenUppercase");
  await page.uncheck("#tokenLowercase");
  await page.click("#generateTokenBtn");

  await expect(page.getByText("Generated Results (4)")).toBeVisible();
  await expect(items).toHaveCount(4);
  for (const value of await items.allTextContents()) {
    expect(value).toMatch(/^[0-9]{16}$/);
  }
});

test("shows warning and disables generate button when no character set is selected", async ({ page }) => {
  await page.goto("/DeveloperHelpTool/uuid/");

  await page.getByRole("tab", { name: "Random Token" }).click();

  await page.uncheck("#tokenUppercase");
  await page.uncheck("#tokenLowercase");
  await page.uncheck("#tokenNumbers");

  const alert = page.getByRole("alert");
  await expect(alert).toBeVisible();
  await expect(alert).toHaveText("Please select at least one character set.");
  await expect(page.locator("#generateTokenBtn")).toBeDisabled();

  // Re-enabling one character set removes the warning and enables the button
  await page.check("#tokenSymbols");
  await expect(alert).toHaveCount(0);
  await expect(page.locator("#generateTokenBtn")).toBeEnabled();
});
