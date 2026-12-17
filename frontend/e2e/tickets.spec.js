import { test, expect } from "@playwright/test";
import { signIn, expectNoSeriousA11yViolations } from "./helpers";

test("creates a ticket through the accessible modal", async ({ page }) => {
  await signIn(page);
  await page.getByRole("link", { name: "Tickets", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Tickets" })).toBeVisible();
  await expectNoSeriousA11yViolations(page);

  const openButton = page.getByRole("button", { name: "New Ticket" });
  await openButton.focus();
  await page.keyboard.press("Enter");

  const dialog = page.getByRole("dialog", { name: "New Ticket" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel("Title")).toBeFocused();
  await expectNoSeriousA11yViolations(page);

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(openButton).toBeFocused();

  await openButton.click();
  await dialog.getByLabel("Title").fill("Printer offline");
  await dialog
    .getByLabel("Description")
    .fill("The second floor printer is offline.");
  await dialog
    .getByLabel("Customer")
    .selectOption({ label: "Northwind Clinic" });
  await dialog.getByLabel("Priority").selectOption("high");
  await dialog.getByRole("button", { name: "Create Ticket" }).click();

  await expect(dialog).toBeHidden();
  await expect(
    page.getByRole("status").filter({ hasText: /Ticket #\d+ created/ }),
  ).toBeVisible();
  const link = page.getByRole("link", { name: "Printer offline" });
  await expect(link).toBeVisible();

  await link.focus();
  await expect(link).toBeFocused();
});

test("tab stays inside the modal", async ({ page }) => {
  await signIn(page);
  await page.goto("/tickets");
  await page.getByRole("button", { name: "New Ticket" }).click();
  const dialog = page.getByRole("dialog", { name: "New Ticket" });

  for (let i = 0; i < 12; i += 1) {
    await page.keyboard.press("Tab");
    const inside = await dialog.evaluate((node) =>
      node.contains(document.activeElement),
    );
    expect(inside).toBe(true);
  }
});

test("skip link and 404 page", async ({ page }) => {
  await signIn(page);
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();

  await page.goto("/does-not-exist");
  await expect(
    page.getByRole("heading", { name: "Page not found" }),
  ).toBeVisible();
});
