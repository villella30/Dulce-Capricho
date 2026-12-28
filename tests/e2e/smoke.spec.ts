import { expect, test } from "@playwright/test";

test.describe("Home — smoke", () => {
  test("carga la página principal con título, H1 y sin errores de consola", async ({
    page,
  }) => {
    const erroresConsola: string[] = [];
    const erroresPagina: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") erroresConsola.push(msg.text());
    });
    page.on("pageerror", (err) => {
      erroresPagina.push(err.message);
    });

    const respuesta = await page.goto("/");
    expect(respuesta?.status()).toBe(200);

    await expect(page).toHaveTitle(/Dulce Capricho/);

    const h1 = page.locator("h1");
    await expect(h1).toBeVisible();
    await expect(h1).toHaveText("Un poquito de dulzura para cada momento");

    expect(erroresPagina).toEqual([]);
    expect(erroresConsola).toEqual([]);
  });
});

