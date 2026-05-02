import { expect, test } from "@playwright/test";

test("home page renders enterprise baseline", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Chat" })).toBeVisible();
  await expect(page.getByText("Engineering baseline")).toBeVisible();
});
