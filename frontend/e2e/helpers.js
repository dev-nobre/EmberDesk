import AxeBuilder from "@axe-core/playwright";
import { expect } from "@playwright/test";

export const credentials = {
  email: "admin@example.com",
  password: "e2e-password-123",
};

export const signIn = async (page) => {
  await page.goto("/login");
  await page.getByLabel("Email address").fill(credentials.email);
  await page.getByLabel("Password", { exact: true }).fill(credentials.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
};

export const expectNoSeriousA11yViolations = async (page) => {
  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter((violation) =>
    ["critical", "serious"].includes(violation.impact),
  );
  expect(
    serious.map((violation) => `${violation.id}: ${violation.help}`),
  ).toEqual([]);
};
