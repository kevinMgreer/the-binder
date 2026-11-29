import { expect, test } from "@playwright/test";
import { openCollection } from "./helpers";

test.use({ viewport: { width: 360, height: 800 } });

test("Select all on 5,000 cards counts them all and renders only the rows near the screen", async ({ page }) => {
  await page.goto("/?seed=5000");
  await openCollection(page);
  await page.getByRole("button", { name: "Select cards" }).click();
  await page.getByRole("button", { name: "Select all" }).click();
  const bar = page.getByTestId("selection-bar");
  await expect(bar).toContainText("5000 selected");
  expect(await page.getByTestId("card-row").count()).toBeLessThan(100);
  // One line: the bar is as tall as its 48px buttons.
  expect((await bar.boundingBox())!.height).toBeLessThanOrEqual(56);
});

test("The bar with 3 selected is one line, with Select all icon-only and nothing truncated", async ({ page, browser }) => {
  await page.goto("/?seed=5000");
  await openCollection(page);
  await page.getByRole("button", { name: "Select cards" }).click();
  const rows = page.getByTestId("card-row");
  for (const i of [0, 1, 2]) await rows.nth(i).getByRole("button").click();
  const bar = page.getByTestId("selection-bar");
  await expect(bar).toContainText("3 selected");
  expect((await bar.boundingBox())!.height).toBeLessThanOrEqual(56);
  const all = (await page.getByRole("button", { name: "Select all" }).boundingBox())!;
  expect(all.width).toBeGreaterThanOrEqual(48);
  expect(all.height).toBeGreaterThanOrEqual(48);
  const clipped = await bar.locator(".shown span").evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth).length);
  expect(clipped).toBe(0);

  // Three digits still fit (999 has ~5px to spare; 1000 would clip).
  const fresh = await (await browser.newContext({ viewport: { width: 360, height: 800 } })).newPage(); // the 5000 seed persists in this context
  await fresh.goto("/?seed=999");
  await openCollection(fresh);
  await fresh.getByRole("button", { name: "Select cards" }).click();
  await fresh.getByRole("button", { name: "Select all" }).click();
  const bar999 = fresh.getByTestId("selection-bar");
  await expect(bar999).toContainText("999 selected");
  const clipped999 = await bar999.locator(".shown span").evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth).length);
  expect(clipped999).toBe(0);
});

test("Changing the set of three cards shows it on their rows", async ({ page }) => {
  await page.goto("/?seed=5000");
  await openCollection(page);
  await page.getByRole("button", { name: "Select cards" }).click();
  const rows = page.getByTestId("card-row");
  for (const i of [0, 1, 2]) await rows.nth(i).getByRole("button").click();
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  const sheet = page.getByRole("dialog", { name: "Edit 3 cards" });
  await sheet.getByRole("button", { name: /^Set/ }).click();
  await sheet.getByLabel("Set", { exact: true }).fill("Bulk Gold");
  await sheet.getByRole("button", { name: "Change 3 cards" }).click();
  await page.getByRole("alertdialog", { name: "Change 3 cards?" }).getByRole("button", { name: "Change" }).click();
  await expect(page.getByTestId("selection-bar")).toHaveCount(0);
  await expect(rows.filter({ hasText: "Bulk Gold" })).toHaveCount(3);
});
