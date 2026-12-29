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

    test.describe("Catálogo", () => {
      test("filtra productos sin recargar y sincroniza la ruta", async ({ page }) => {
        await page.goto("/catalogo");
        await expect(page.getByRole("heading", { name: "Catálogo", level: 1 })).toBeVisible();
        await expect(page.getByRole("article").first()).toBeVisible();
        await page.getByRole("button", { name: "Tortas frutales" }).click();
        await expect(page).toHaveURL(/categoria=tortas-frutales/);
        await expect(page.getByRole("article")).toHaveCount(3);
      });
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

  test("navega por todas las secciones desde el footer", async ({ page }) => {
    await page.goto("/");

    const footer = page.getByRole("contentinfo");
    await expect(footer).toBeVisible();

    const footerNav = footer.getByRole("navigation", {
      name: "Navegación de pie",
    });
    const destinos = [
      { nombre: "Inicio", ruta: "/" },
      { nombre: "Catálogo", ruta: "/catalogo" },
      { nombre: "Personalizadas", ruta: "/personalizadas" },
      { nombre: "Nosotros", ruta: "/nosotros" },
      { nombre: "Contacto", ruta: "/contacto" },
    ];

    for (const destino of destinos) {
      await page.goto("/");
      await footerNav.getByRole("link", { name: destino.nombre }).click();
      await expect(page).toHaveURL(new RegExp(`${destino.ruta}$`));
      await expect(page.getByRole("contentinfo")).toBeVisible();
    }
  });

  test("muestra la página 404 en español", async ({ page }) => {
    const respuesta = await page.goto("/ruta-que-no-existe");

    expect(respuesta?.status()).toBe(404);
    await expect(
      page.getByRole("heading", {
        name: "Esta página no existe",
        level: 1,
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Volver al inicio" }),
    ).toBeVisible();
  });

  test("expone sitemap y robots", async ({ page }) => {
    const sitemap = await page.request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);
    expect(await sitemap.text()).toContain("/catalogo");

    const robots = await page.request.get("/robots.txt");
    expect(robots.status()).toBe(200);
    expect(await robots.text()).toContain("User-agent:");
  });
});

