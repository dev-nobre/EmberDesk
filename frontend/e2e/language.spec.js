import { test, expect } from "@playwright/test";
import { signIn, expectNoSeriousA11yViolations } from "./helpers";

test("the interface switches to Portuguese and remembers it", async ({
  page,
}) => {
  await signIn(page);
  await page.getByRole("combobox", { name: "Language" }).selectOption("pt");

  await expect(page.getByRole("heading", { name: "Painel" })).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Chamados", exact: true }),
  ).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await expectNoSeriousA11yViolations(page);

  await page.reload();
  await page.getByRole("link", { name: "Chamados", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Novo chamado" }),
  ).toBeVisible();
  await expect(page.getByLabel("Buscar chamados")).toBeVisible();
});

test("a Portuguese browser gets Portuguese by default", async ({ browser }) => {
  const context = await browser.newContext({ locale: "pt-BR" });
  const page = await context.newPage();
  await page.goto("/login");
  await expect(page.getByLabel("E-mail")).toBeVisible();
  await expect(page.getByRole("button", { name: "Entrar" })).toBeVisible();
  await context.close();
});
