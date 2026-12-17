import { test, expect } from "@playwright/test";
import { signIn, expectNoSeriousA11yViolations } from "./helpers";

test("customers are searchable and have a detail page", async ({ page }) => {
  await signIn(page);
  await page.getByRole("link", { name: "Customers", exact: true }).click();

  await page.getByRole("button", { name: "New Customer" }).click();
  const create = page.getByRole("dialog", { name: "New Customer" });
  await create.getByLabel("Company Name").fill("Padaria São João");
  await create.getByRole("button", { name: "Create Customer" }).click();
  await expect(create).toBeHidden();

  await page.getByLabel("Search customers").fill("padaria sao");
  await expect(
    page.getByRole("link", { name: "Northwind Clinic" }),
  ).toBeHidden();
  await page.getByRole("link", { name: "Padaria São João" }).click();

  await expect(
    page.getByRole("heading", { name: "Padaria São João" }),
  ).toBeVisible();
  await expect(page.getByText("No agent linked.")).toBeVisible();
  await expectNoSeriousA11yViolations(page);

  await page.getByRole("button", { name: "Edit" }).click();
  const edit = page.getByRole("dialog", { name: "Edit Customer" });
  await edit.getByLabel("Phone").fill("+55 11 3000-0000");
  await edit.getByRole("button", { name: "Save" }).click();
  await expect(edit).toBeHidden();
  await expect(page.getByText("+55 11 3000-0000")).toBeVisible();

  await page.getByRole("link", { name: "View all →" }).click();
  await expect(page.getByLabel("Filter by customer")).toHaveValue(
    /[0-9a-f]{24}/,
  );
});
