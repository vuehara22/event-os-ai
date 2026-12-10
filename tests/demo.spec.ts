import { expect, test } from "@playwright/test";
import { labels } from "../lib/content";
const future = () =>
  new Date(Date.now() + 45 * 86400000).toISOString().slice(0, 10);
test("route catalog renders and returns a proper 404", async ({ request }) => {
  for (const path of [
    "/",
    "/platform",
    "/solutions",
    "/pricing",
    "/integrations",
    "/contact",
    "/catalog",
    "/demo",
    ...Object.keys(labels).map((m) => "/demo/" + m),
    "/robots.txt",
    "/sitemap.xml",
  ]) {
    const r = await request.get(path);
    expect(r.status(), path).toBe(200);
  }
  expect((await request.get("/demo/does-not-exist")).status()).toBe(404);
});
test("consultation to quote, inventory reservation, delivery and return", async ({
  page,
}) => {
  await page.goto("/demo/inbox");
  await page.getByLabel("Fecha del evento").fill(future());
  await page.getByRole("button", { name: "Analizar solicitud" }).click();
  await expect(page.getByText("Selección del catálogo para")).toBeVisible();
  await page.getByRole("button", { name: "Guardar borrador" }).click();
  await page.getByRole("link", { name: "Ver cotizaciones" }).click();
  await page.getByRole("button", { name: "Abrir", exact: true }).click();
  await page.getByRole("button", { name: "Marcar como enviada" }).click();
  await page.getByRole("button", { name: "Aprobar en demo" }).click();
  await page.getByRole("button", { name: "Confirmar y reservar" }).click();
  await expect(
    page.getByText("Evento confirmado y stock reservado."),
  ).toBeVisible();
  await page.goto("/demo/events");
  await page
    .getByRole("row")
    .filter({ hasText: "Propuesta · Boda" })
    .getByRole("button", { name: "Abrir" })
    .click();
  await page.getByLabel("Responsable").selectOption("EMP-2");
  await page
    .getByRole("combobox", { name: "Vehículo", exact: true })
    .selectOption({ index: 2 });
  for (const stage of [
    "En preparación",
    "Preparado",
    "Cargado",
    "Entregado",
    "Retiro",
    "Inspección",
  ]) {
    await page
      .getByRole("button", { name: "Avanzar a " + stage, exact: true })
      .click();
    if (stage === "En preparación") {
      const inputs = await page
        .getByRole("spinbutton", { name: /Preparado ·/ })
        .all();
      for (const input of inputs)
        await input.fill((await input.getAttribute("max")) ?? "0");
    }
  }
  await expect(page.getByText("Comprobante simulado")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Registrar inspección" }),
  ).toHaveCount(3);
});
test("inspection records six missing and four damaged, then permits approval", async ({
  page,
}) => {
  await page.goto("/demo/returns");
  await page.getByLabel("Devueltos").fill("294");
  await page.getByLabel("Dañados").fill("4");
  await page.getByRole("button", { name: "Registrar inspección" }).click();
  await expect(page.getByText("6 faltantes · 4 dañados")).toBeVisible();
  await page.getByRole("button", { name: "Avanzar a Limpieza" }).click();
  await page.getByRole("button", { name: "Avanzar a Cerrado" }).click();
  await page.goto("/demo/approvals");
  await page.getByRole("button", { name: "Aprobar", exact: true }).click();
  await expect(
    page.getByRole("cell", { name: "Aprobada", exact: true }),
  ).toBeVisible();
});
test("moodboard persists, converts to quote and is scoped to its tenant", async ({
  page,
}) => {
  await page.goto("/demo/stylist");
  await page.getByLabel("Fecha del evento").fill(future());
  await page.getByRole("button", { name: "Guardar moodboard" }).click();
  await page.getByRole("button", { name: "Convertir en cotización" }).click();
  await page.getByRole("link", { name: "Ver cotizaciones" }).click();
  await expect(
    page.getByRole("cell", { name: "Mesa Romantic Garden" }),
  ).toBeVisible();
  await page.getByRole("combobox", { name: "Empresa" }).selectOption("lino");
  await expect(
    page.getByRole("cell", { name: "Mesa Romantic Garden" }),
  ).toHaveCount(0);
  await page.getByRole("combobox", { name: "Empresa" }).selectOption("maison");
  await expect(
    page.getByRole("cell", { name: "Mesa Romantic Garden" }),
  ).toBeVisible();
  await page.goto("/demo/moodboards");
  await expect(
    page.getByRole("cell", { name: "Mesa Romantic Garden" }),
  ).toBeVisible();
});
test("purchase approval and receipt, branch report and executive query", async ({
  page,
}) => {
  await page.goto("/demo/procurement");
  await page.getByRole("button", { name: "Solicitar compra" }).click();
  await page.getByRole("link", { name: "Centro de aprobaciones" }).click();
  await page.getByRole("button", { name: "Aprobar", exact: true }).click();
  await page.getByRole("button", { name: "Registrar recepción" }).click();
  await expect(page.getByRole("cell", { name: "Recibida" })).toBeVisible();
  await page.goto("/demo/branches");
  await expect(page.getByRole("cell", { name: "Tulum" })).toBeVisible();
  await page.goto("/demo/copilot");
  await page
    .getByRole("button", { name: "¿Cuánto facturamos este mes?" })
    .click();
  await page.getByRole("button", { name: "Consultar datos" }).click();
  await expect(page.getByText("Ingresos de eventos del mes:")).toBeVisible();
});
test("contact form validates fields and prepares a brief locally", async ({
  page,
}) => {
  await page.goto("/contact");
  await page.getByRole("button", { name: "Preparar solicitud" }).click();
  await expect(page.getByLabel("Resumen de la solicitud")).toHaveCount(0);
  await page.getByLabel("Nombre", { exact: true }).fill("Persona de prueba");
  await page.getByLabel("Empresa", { exact: true }).fill("Evento ficticio");
  await page.getByLabel("Email", { exact: true }).fill("demo@example.test");
  await page.getByRole("button", { name: "Preparar solicitud" }).click();
  await expect(page.getByLabel("Resumen de la solicitud")).toHaveValue(
    /Evento ficticio/,
  );
});
for (const [width, height] of [
  [1440, 1000],
  [820, 1000],
  [390, 844],
]) {
  test(`visual smoke and overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    for (const [path, name] of [
      ["/", "landing"],
      ["/demo/dashboard", "dashboard"],
      ["/demo/catalog", "catalog"],
    ]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
        path,
      ).toBe(true);
      expect(
        await page
          .locator("img")
          .first()
          .evaluate(async (img) => {
            try {
              await (img as HTMLImageElement).decode();
              return (img as HTMLImageElement).naturalWidth > 0;
            } catch {
              return false;
            }
          }),
      ).toBe(true);
      if (process.env.CAPTURE_SCREENSHOTS)
        await page.screenshot({
          path: `docs/screenshots/${name}-${width}.png`,
          animations: "disabled",
        });
    }
    expect(errors).toEqual([]);
  });
}
test("overlapping quotes cannot overbook the same catalog item", async ({
  page,
}) => {
  await page.goto("/demo/quotes");
  const form = page.locator("#quote-form form");
  for (const name of ["Reserva A", "Reserva B"]) {
    await form.getByLabel("Nombre del evento").fill(name);
    await form.getByLabel("Cliente", { exact: true }).fill("Cliente ficticio");
    await form.getByLabel("Fecha", { exact: true }).fill(future());
    await form
      .getByRole("combobox", { name: "Producto", exact: true })
      .selectOption("MAISON-001");
    await form.getByLabel("Cantidad").fill("140");
    await form.getByRole("button", { name: "Agregar pieza" }).click();
    await form.getByRole("button", { name: "Guardar cotización" }).click();
    await form.getByRole("button", { name: "Quitar", exact: true }).click();
    await page
      .getByRole("row")
      .filter({ hasText: name })
      .getByRole("button", { name: "Abrir" })
      .click();
    await page.getByRole("button", { name: "Marcar como enviada" }).click();
    await page.getByRole("button", { name: "Aprobar en demo" }).click();
    await page.getByRole("button", { name: "Confirmar y reservar" }).click();
  }
  await expect(
    page.getByText("Stock insuficiente para Silla Tiffany."),
  ).toBeVisible();
  await page.goto("/demo/events");
  await expect(
    page.getByRole("cell", { name: "Reserva A", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("cell", { name: "Reserva B", exact: true }),
  ).toHaveCount(0);
});
