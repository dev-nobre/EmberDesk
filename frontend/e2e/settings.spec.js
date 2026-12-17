import { test, expect } from "@playwright/test";
import { signIn, expectNoSeriousA11yViolations } from "./helpers";

test("settings validate the password confirmation and save the time zone", async ({
  page,
}) => {
  await signIn(page);
  await page.getByRole("link", { name: "Settings", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();
  await expectNoSeriousA11yViolations(page);

  await page.getByLabel("Current password").fill("wrong-password-1");
  await page
    .getByLabel("New password", { exact: true })
    .fill("new-password-123");
  await page.getByLabel("Confirm new password").fill("different-password");
  await page.getByRole("button", { name: "Change password" }).click();
  await expect(page.getByText("The new passwords do not match.")).toBeVisible();

  await page.getByLabel("Confirm new password").fill("new-password-123");
  await page.getByRole("button", { name: "Change password" }).click();
  await expect(page.getByText("Senha atual incorreta")).toBeVisible();

  await page.getByLabel("Time zone").selectOption("America/Manaus");
  await page.getByRole("button", { name: "Save company" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Company settings saved" }),
  ).toBeVisible();

  await page.reload();
  await expect(page.getByLabel("Time zone")).toHaveValue("America/Manaus");
});
