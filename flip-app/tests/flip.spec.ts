import { expect, test, type Page } from "@playwright/test";

const ROUTES = [
  "/", "/bienvenida", "/onboarding", "/registro", "/login", "/recuperar", "/explorar", "/categorias", "/buscar", "/producto/p1", "/vender", "/vender/ia",
  "/vender/editar/p2", "/vender/confirmado", "/smart-match", "/estoy-buscando", "/favoritos", "/chats", "/chats/c1", "/oferta/p4", "/checkout/p4",
  "/compra/confirmada", "/envio/o1", "/compras", "/ventas", "/u/u-luc", "/perfil", "/perfil/publicaciones", "/resenas", "/notificaciones", "/saldo",
  "/reclamos", "/ayuda", "/configuracion",
];

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  return errors;
}

test.describe("humo: todas las rutas cargan sin errores", () => {
  for (const route of ROUTES) {
    test(route, async ({ page }) => {
      const errors = trackErrors(page);
      const res = await page.goto(route);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1").first()).toBeVisible();
      // accesibilidad básica: botones y enlaces con nombre accesible, imágenes con alt
      for (const el of await page.locator("button:visible, a:visible").all()) {
        const name = ((await el.getAttribute("aria-label")) ?? (await el.innerText()) ?? "").trim();
        expect(name, `elemento sin nombre accesible en ${route}`).not.toBe("");
      }
      expect(await page.locator("img:not([alt])").count()).toBe(0);
      expect(errors).toEqual([]);
    });
  }
  test("ruta inexistente → 404", async ({ page }) => {
    expect((await page.goto("/producto/no-existe"))?.status()).toBe(404);
  });
  test("el panel admin no existe en producción sin FLIP_DEMO_ADMIN", async ({ page }) => {
    expect((await page.goto("/admin"))?.status()).toBe(404);
  });
});

test("registro valida campos y entra a la demo", async ({ page }) => {
  await page.goto("/registro");
  await page.getByRole("button", { name: "Entrar a la demo" }).click();
  await expect(page.getByText("Ingresá un email válido.")).toBeVisible();
  await expect(page.getByText("Ingresá tu nombre.")).toBeVisible();
  await page.getByLabel("Nombre").fill("Ana");
  await page.getByLabel("Email").fill("ana@example.com");
  await page.getByLabel("Contraseña").fill("12345678");
  await page.getByRole("button", { name: "Entrar a la demo" }).click();
  await expect(page).toHaveURL("/");
});

test("la barra inferior navega a las cinco secciones", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Principal" });
  for (const [label, url] of [["Explorar", "/explorar"], ["Vender", "/vender"], ["Chats", "/chats"], ["Perfil", "/perfil"], ["Inicio", "/"]] as const) {
    await nav.getByRole("link", { name: new RegExp(label) }).click();
    await expect(page).toHaveURL(url);
  }
});

test("buscador filtra y muestra estado vacío", async ({ page }) => {
  await page.goto("/buscar");
  await page.getByLabel("Buscar productos").fill("samba");
  await expect(page.getByText("1 resultado")).toBeVisible();
  await page.getByLabel("Buscar productos").fill("zzzz");
  await expect(page.getByText("No encontramos resultados")).toBeVisible();
});

test("favoritos: guardar y ver", async ({ page }) => {
  await page.goto("/producto/p4");
  await page.getByRole("button", { name: "Guardar en favoritos" }).click();
  await expect(page.getByRole("button", { name: "Quitar de favoritos" })).toBeVisible();
  await page.goto("/favoritos");
  await expect(page.getByText("Zapatillas Adidas Samba")).toBeVisible();
});

test("Estoy buscando → Smart Match muestra solo coincidencias reales", async ({ page }) => {
  await page.goto("/smart-match");
  await expect(page.getByText("Todavía no tenés búsquedas")).toBeVisible();
  await page.goto("/estoy-buscando");
  await page.getByRole("button", { name: "Guardar búsqueda" }).click();
  await expect(page.getByText("Escribí qué buscás")).toBeVisible();
  await page.getByLabel("¿Qué estás buscando?").fill("nike air force");
  await page.getByRole("button", { name: "Guardar búsqueda" }).click();
  await page.goto("/smart-match");
  await expect(page.getByText("1 coincidencia")).toBeVisible();
  await expect(page.getByRole("link", { name: /Zapatillas Nike Air Force 1/ })).toBeVisible();
});

test("oferta: valida mínimos y registra", async ({ page }) => {
  await page.goto("/oferta/p4");
  await page.getByLabel(/Tu oferta/).fill("1000");
  await page.getByRole("button", { name: "Enviar oferta" }).click();
  await expect(page.locator("[role=alert]:not(next-route-announcer)").first()).toContainText("La oferta mínima");
  await page.getByLabel(/Tu oferta/).fill("99999999");
  await page.getByRole("button", { name: "Enviar oferta" }).click();
  await expect(page.locator("[role=alert]:not(next-route-announcer)").first()).toContainText("menor al precio publicado");
  await page.getByRole("button", { name: "−10 %" }).click();
  await page.getByRole("button", { name: "Enviar oferta" }).click();
  await expect(page.getByText("Oferta registrada")).toBeVisible();
});

test("chat: aceptar contraoferta → checkout con el precio negociado → compra de prueba", async ({ page }) => {
  await page.goto("/chats/c1");
  await page.getByRole("button", { name: "Aceptar" }).click();
  await page.getByRole("link", { name: /Pagar/ }).click();
  await expect(page).toHaveURL(/checkout\/p1\?precio=10000000/);
  await expect(page.getByText(/100\.000,00/).first()).toBeVisible();
  await page.getByRole("link", { name: "Confirmar compra de prueba" }).click();
  await expect(page.getByRole("heading", { name: "Compra simulada confirmada" })).toBeVisible();
});

test("checkout ignora precios negociados manipulados", async ({ page }) => {
  await page.goto("/checkout/p4?precio=1");
  await expect(page.getByText(/85\.000,00/).first()).toBeVisible();
  await page.goto("/checkout/p4?precio=999999999");
  await expect(page.getByText(/85\.000,00/).first()).toBeVisible();
  await page.goto("/checkout/p1?precio=10000000"); // contraoferta real del chat c1
  await expect(page.getByText(/100\.000,00/).first()).toBeVisible();
});

test("carga de fotos rechaza archivos que no son imagen", async ({ page }) => {
  await page.goto("/vender");
  await page.getByLabel("Elegir fotos de la galería").setInputFiles({ name: "virus.txt", mimeType: "text/plain", buffer: Buffer.from("hola") });
  await expect(page.getByText("solo JPG, PNG o WebP")).toBeVisible();
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
  await page.getByLabel("Elegir fotos de la galería").setInputFiles({ name: "foto.png", mimeType: "image/png", buffer: png });
  await expect(page.getByRole("img", { name: /Foto 1/ })).toBeVisible();
});

test("publicación: exige validar campos y confirmar antes de publicar", async ({ page }) => {
  await page.goto("/vender/ia");
  await page.getByRole("button", { name: "Publicar (demo)" }).click();
  await expect(page.getByText("El título debe tener al menos 5 caracteres.")).toBeVisible();
  await page.getByRole("button", { name: "Ver un ejemplo de sugerencias" }).click();
  await expect(page.getByText("no proviene de tu foto")).toBeVisible();
  await page.getByRole("button", { name: "Publicar (demo)" }).click();
  await expect(page.getByText("Confirmá la información para continuar.")).toBeVisible();
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Publicar (demo)" }).click();
  await expect(page).toHaveURL(/vender\/confirmado/);
});

test("solo el dueño puede editar una publicación", async ({ page }) => {
  expect((await page.goto("/vender/editar/p1"))?.status()).toBe(404);
  expect((await page.goto("/vender/editar/p2"))?.status()).toBe(200);
});
