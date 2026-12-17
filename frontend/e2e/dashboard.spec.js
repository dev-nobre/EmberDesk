import { test, expect } from "@playwright/test";
import { signIn, expectNoSeriousA11yViolations } from "./helpers";

test("dashboard cards open the matching ticket filter", async ({ page }) => {
  await signIn(page);

  const stats = page.getByRole("region", { name: "Ticket statistics" });
  await expect(stats.getByText("Resolved Today")).toBeVisible();
  await expectNoSeriousA11yViolations(page);

  await stats.getByRole("link", { name: /Unassigned/ }).click();
  await expect(page).toHaveURL(/\/tickets\?assignedTo=none$/);
  await expect(page.getByLabel("Filter by assignee")).toHaveValue("none");
});
