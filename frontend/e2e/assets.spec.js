import { test, expect } from "@playwright/test";
import { signIn, expectNoSeriousA11yViolations } from "./helpers";

test("creating an asset shows its client token once and allows a responsible", async ({
  page,
}) => {
  await signIn(page);
  await page.getByRole("link", { name: "Assets", exact: true }).click();
  await page.getByRole("button", { name: "New Asset" }).click();

  const create = page.getByRole("dialog", { name: "New Asset" });
  await create.getByLabel("Asset Name").fill("Front desk computer");
  await create
    .getByLabel("Customer")
    .selectOption({ label: "Northwind Clinic" });
  await create.getByLabel("Machine User").fill("Reception");
  await expectNoSeriousA11yViolations(page);
  await create.getByRole("button", { name: "Create Asset" }).click();

  const notice = page.getByRole("dialog", { name: "Client Token" });
  await expect(notice.locator("code")).toHaveText(/^[A-Za-z0-9_-]{20,}$/);
  await notice.getByRole("button", { name: "Done" }).click();

  await page.getByLabel("Search assets").fill("front desk");
  await page.getByRole("button", { name: "Edit Front desk computer" }).click();
  const edit = page.getByRole("dialog", { name: "Edit Asset" });
  await edit.getByLabel("Responsible").selectOption({ index: 1 });
  await edit.getByRole("button", { name: "Save" }).click();
  await expect(edit).toBeHidden();

  const card = page
    .getByRole("article")
    .filter({ hasText: "Front desk computer" });
  await expect(card.getByText("Reception")).toBeVisible();
  await expect(card.getByText("Responsible")).toBeVisible();
  await expect(card.locator("dd").nth(3)).not.toHaveText("—");
  await expectNoSeriousA11yViolations(page);
});
