// Что делает: сценарий станции Кузницы для Game of Life — кнопка Start отвечает и на пустом поле, и с живыми клетками.
// Запускает его WorldForge/station/scripts/lib/scenarios.mjs в Chromium и Safari (WebKit); путь задан в forge.json.
// Контракт: run({ browser, siteUrl, check, watch }); check(условие, 'что не так') останавливает сценарий с этим текстом.

const GLIDER = [[1, 2], [2, 3], [3, 1], [3, 2], [3, 3]]; // «планер» из 5 клеток — на замкнутом поле живёт вечно
const COLS = 30;

export default [
  {
    id: 'start-button',
    title: 'Start: пустое поле — подсказка; с клетками — поколения идут, Pause останавливает',
    async run({ browser, siteUrl, check, watch }) {
      const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
      const page = await context.newPage();
      const errors = watch(page);
      await page.goto(`${siteUrl}/index.html`, { waitUntil: 'load' });
      const start = page.locator('#start');

      // 1. Пустое поле: Start не запускает игру, но говорит, что сделать
      await start.click();
      check(/empty/i.test(await page.locator('#hint').textContent()), 'Start на пустом поле: подсказки нет');
      check((await start.textContent()).trim() === 'Start', 'на пустом поле игра запустилась');

      // 2. Рисуем планер и запускаем
      for (const [r, c] of GLIDER) await page.locator('.cell').nth(r * COLS + c).click();
      check((await page.locator('#population').textContent()) === '5', 'после 5 нажатий на поле не 5 живых клеток');
      check(!/empty/i.test(await page.locator('#hint').textContent()), 'подсказка «поле пустое» не убралась');
      await start.click();
      check((await start.textContent()).trim() === 'Pause', 'после Start кнопка не стала Pause');
      await page.waitForTimeout(2500);
      const generation = Number(await page.locator('#generation').textContent());
      check(generation >= 2, `за 2,5 с прошло поколений: ${generation}`);
      check((await page.locator('#population').textContent()) === '5', 'планер не сохранил 5 клеток');

      // 3. Pause останавливает
      await start.click();
      const stopped = await page.locator('#generation').textContent();
      await page.waitForTimeout(1500);
      check((await page.locator('#generation').textContent()) === stopped, 'после Pause поколения продолжают идти');
      check(!errors.length, `ошибки страницы: ${errors.join('; ')}`);
      await context.close();
    },
  },
];
