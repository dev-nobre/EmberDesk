import { test, expect } from "@playwright/test";
import { signIn, expectNoSeriousA11yViolations } from "./helpers";

test("admin adds an agent and links a customer", async ({ page }) => {
  await signIn(page);
  await page.getByRole("link", { name: "Team", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Team" })).toBeVisible();
  await expectNoSeriousA11yViolations(page);

  await page.getByRole("button", { name: "New Member" }).click();
  const create = page.getByRole("dialog", { name: "New Member" });
  await create.getByLabel("Name").fill("Field Agent");
  await create.getByLabel("Email").fill("field.agent@example.com");
  await create.getByLabel("Temporary password").fill("agent-password-123");
  await create.getByRole("button", { name: "Add Member" }).click();
  await expect(create).toBeHidden();

  const row = page.getByRole("row", { name: /Field Agent/ });
  await expect(row.getByText("0 linked")).toBeVisible();

  await page.getByRole("button", { name: "Edit Field Agent" }).click();
  const edit = page.getByRole("dialog", { name: "Edit Member" });
  await edit.getByLabel("Northwind Clinic").check();
  await expectNoSeriousA11yViolations(page);
  await edit.getByRole("button", { name: "Save" }).click();
  await expect(edit).toBeHidden();
  await expect(row.getByText("1 linked")).toBeVisible();
});
