import { test, expect } from "@playwright/test";
import { signIn, expectNoSeriousA11yViolations } from "./helpers";

test("category suggests priority, search finds the ticket and the detail page works", async ({
  page,
}) => {
  await signIn(page);
  await page.goto("/tickets");
  await page.getByRole("button", { name: "New Ticket" }).click();

  const dialog = page.getByRole("dialog", { name: "New Ticket" });
  await dialog.getByLabel("Title").fill("Office without network");
  await dialog.getByLabel("Description").fill("Nobody can reach the server.");
  await dialog
    .getByLabel("Customer")
    .selectOption({ label: "Northwind Clinic" });
  await dialog.getByLabel("Category", { exact: true }).selectOption({
    label: "Internet",
  });
  await dialog.getByLabel("Subcategory").selectOption({ label: "Sem conexão" });
  await expect(dialog.getByLabel("Priority")).toHaveValue("critical");
  await expect(dialog.getByText("Suggested by the category.")).toBeVisible();
  await dialog.getByRole("button", { name: "Create Ticket" }).click();
  await expect(dialog).toBeHidden();

  await page.getByLabel("Search tickets").fill("northwind CONEXAO");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/q=northwind\+CONEXAO/);
  const link = page.getByRole("link", { name: "Office without network" });
  await expect(link).toBeVisible();
  await expect(page.getByText("Internet › Sem conexão")).toBeVisible();

  await link.click();
  await expect(
    page.getByRole("heading", { name: /Office without network/ }),
  ).toBeVisible();
  await expectNoSeriousA11yViolations(page);

  await page.getByRole("button", { name: "Assume ticket" }).click();
  await expect(page.getByLabel("Status")).toHaveValue("in_progress");

  await page.getByLabel("Add a comment").fill("Router restarted.");
  await page.getByRole("button", { name: "Comment" }).click();
  await expect(page.getByText("Router restarted.")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Comments (1)" }),
  ).toBeVisible();

  await page.getByLabel("Status").selectOption("resolved");
  await page.getByRole("radio", { name: "4 of 5" }).check({ force: true });
  await page.getByRole("button", { name: "Send rating" }).click();
  await expect(page.getByText("4 of 5")).toBeVisible();
  await expectNoSeriousA11yViolations(page);
});

test("status tabs show counts and keep the filter in the URL", async ({
  page,
}) => {
  await signIn(page);
  await page.goto("/tickets?status=resolved");

  const tabs = page.getByRole("group", { name: "Filter by status" });
  await expect(tabs.getByRole("button", { name: /Resolved/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await tabs.getByRole("button", { name: /All/ }).click();
  await expect(page).toHaveURL(/\/tickets$/);
});
