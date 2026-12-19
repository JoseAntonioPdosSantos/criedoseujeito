// O menu do painel é uma gaveta no celular: abre antes de procurar um item e fecha depois de só olhar.
// Em tela larga a barra lateral já está aberta e nada precisa ser feito.
const narrow = page => (page.viewportSize()?.width ?? 1280) < 1024;
export async function openMenu(page) {
  if (!narrow(page)) return;
  const toggle = page.locator('#mn-toggle');
  await toggle.waitFor(); // aparece quando a sessão é confirmada
  if ((await toggle.getAttribute('aria-expanded')) === 'false') await toggle.click();
}
export async function closeMenu(page) {
  if (!narrow(page)) return;
  const toggle = page.locator('#mn-toggle');
  if ((await toggle.getAttribute('aria-expanded')) === 'true') await page.keyboard.press('Escape');
}
