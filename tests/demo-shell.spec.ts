import { expect, test } from "@playwright/test";

test("loads the default demo shell and keeps demo presets visible", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", {
      name: /zero-copy webgpu simulation/i,
    }),
  ).toBeVisible();

  await expect(page.getByTestId("demo-preset-list")).toBeVisible();
  await expect(page.getByTestId("runtime-diagnostics")).toBeVisible();
  await expect(page.getByRole("button", { name: /orbital vortex/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /rain curtain/i })).toBeVisible();
  await expect(page.getByRole("button", { name: /pulse lattice/i })).toBeVisible();

  await page.screenshot({
    fullPage: true,
    path: "artifacts/demo-shell.png",
  });
});

test("loads the forced fallback shell", async ({ page }) => {
  await page.goto("/?forceFallback=1");

  await expect(page.getByTestId("availability-overlay")).toBeVisible();
  await expect(
    page.getByTestId("availability-overlay").getByRole("heading", {
      name: /fallback mode/i,
    }),
  ).toBeVisible();
  await expect(page.getByTestId("demo-preset-list")).toBeVisible();
});
