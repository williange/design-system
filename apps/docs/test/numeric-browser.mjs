// Real-browser regression on built gallery (standalone, suitable for CI).
// Standalone: node test/numeric-browser.mjs (DS_BROWSERS=chromium,firefox,webkit).
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile, mkdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium, firefox, webkit } from 'playwright';

const axePath = createRequire(import.meta.url).resolve('axe-core');
const widths = [320, 390, 768, 1440];
const storyId = '#formularios-decimalinput-moneyinput-e-quantitystepper';
export async function checkNumericControls(page, base, engine = 'Chromium') {
  for (const width of widths) for (const mode of ['Claro', 'Escuro']) {
    const context = `${engine} ${width}px ${mode}`;
    await page.setViewportSize({ width, height: 900 });
    await page.goto(base);
    await page.getByRole('group', { name: 'App', exact: true }).getByRole('button', { name: width === 320 || width === 768 ? 'Prateleira' : 'Somar', exact: true }).click();
    await page.getByRole('group', { name: 'Modo', exact: true }).getByRole('button', { name: mode }).click();
    const story = page.locator(storyId);
    await story.waitFor();
    const form = story.locator('form');
    const taxa = story.getByLabel('Taxa de conversão');
    const money = story.getByLabel('Valor em reais');
    const quantity = story.getByLabel('Quantidade de farinha');
    const plus = story.getByRole('button', { name: 'Aumentar farinha' });
    const minus = story.getByRole('button', { name: 'Diminuir farinha' });
    const submit = story.getByRole('button', { name: 'Conferir valores' });
    const domValid = () => form.evaluate(f => f.checkValidity());
    const submitted = () => form.evaluate(f => [...new FormData(f).entries()]);

    const dir = process.env.DS_NUMERIC_SCREENSHOTS;
    if (dir && (width === 320 || width === 1440)) {
      await mkdir(dir, { recursive: true });
      await form.evaluate(e=>e.scrollIntoView({block:'center'}));
      await form.screenshot({ path: path.join(dir, `numeric-${engine}-${width}-${mode}.png`) });
    }

    await taxa.fill('1.234');
    await taxa.press('Tab');
    assert.equal(await taxa.inputValue(), '1.234', `ambiguity draft ${context}`);
    assert.equal(await taxa.getAttribute('aria-invalid'), 'true', context);
    assert.equal(await domValid(), false, context);
    assert.ok(!(await submitted()).some(([name]) => name === 'taxa'), `stale canonical value ${context}`);
    assert.ok(await story.getByRole('alert').isVisible(), context);
    // Check actual contrast/labels and described-by linkage in the error state.
    await page.addScriptTag({ path: axePath });
    const axeError = await story.evaluate(async node => (await window.axe.run(node, { rules: { region: { enabled: false } } })).violations);
    assert.deepEqual(axeError.map(v => [v.id, v.nodes.map(n => n.target)]), [], `axe error state ${context}`);

    await taxa.fill('1.234,500000');
    await taxa.press('Tab');
    assert.equal(await taxa.inputValue(), '1.234,500000', context);
    await money.fill('R$ -9007199254740993,01');
    await money.press('Tab');
    assert.equal(await money.inputValue(), '-9.007.199.254.740.993,01', context);
    assert.equal(await domValid(), true, context);
    await quantity.fill('4,90');
    assert.equal(await plus.isDisabled(), true, context);
    assert.equal(await minus.isEnabled(), true, context);
    await quantity.fill('4,75');
    await quantity.press('ArrowUp');
    assert.equal(await quantity.inputValue(), '5,00', context);
    assert.equal(await plus.isDisabled(), true, context);
    await quantity.press('ArrowDown');
    assert.equal(await quantity.inputValue(), '4,75', context);
    assert.equal(await quantity.evaluate(e => e === document.activeElement), true, context);
    await minus.click();
    assert.equal(await quantity.inputValue(), '4,50', context);
    // Check every visible touch target, not just that the component fits the viewport.
    const geometry = await story.evaluate(node => {
      const form = node.querySelector('form'), input = node.querySelector('.ui-quantity__input input');
      const buttons = [...node.querySelectorAll('.ui-quantity__button')];
      const a = form.getBoundingClientRect(), b = input.getBoundingClientRect();
      return { formOverflow: form.scrollWidth - form.clientWidth,
        left: a.left, right: a.right, inputWidth: b.width,
        buttons: buttons.map(n => { const r = n.getBoundingClientRect(); return { width: r.width, height: r.height, left: r.left, right: r.right }; }) };
    });
    assert.ok(geometry.formOverflow <= 2 && geometry.inputWidth > 25, `form clips ${context}`);
    assert.ok(geometry.buttons.every(b => b.width >= 43.9 && b.height >= 43.9 && b.left >= geometry.left-1 && b.right <= geometry.right+1), `touch target ${context} ${JSON.stringify(geometry)}`);
    assert.equal(await story.getByLabel('Quantidade bloqueada').isDisabled(), true, context);
    await quantity.fill('6');
    assert.equal(await plus.isDisabled(), true, context);
    assert.equal(await minus.isDisabled(), true, context);
    assert.equal(await domValid(), false, context);
    await quantity.fill('');
    assert.equal(await plus.isDisabled(), true, context);
    assert.equal(await minus.isDisabled(), true, context);
    await quantity.fill('1,25');
    await quantity.focus();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    // The quantity '+' is followed by a disabled fieldset and this submit button.
    assert.ok(await submit.evaluate(e=>e === document.activeElement && e.matches(':focus-visible')), `keyboard primary focus ${context}`);
    const focusStyle = await submit.evaluate(e=>({style:getComputedStyle(e).outlineStyle,width:getComputedStyle(e).outlineWidth}));
    assert.equal(focusStyle.style,'solid',context);
    assert.ok(parseFloat(focusStyle.width)>=2,context);
    await page.mouse.move(0,0);
    const primaryColors = await submit.evaluate(e => ({ color: getComputedStyle(e).color, background: getComputedStyle(e).backgroundColor }));
    await submit.hover();
    assert.deepEqual(await submit.evaluate(e => ({ color: getComputedStyle(e).color, background: getComputedStyle(e).backgroundColor })), primaryColors, `primary hover contrast tokens ${context}`);
    assert.notEqual(await submit.evaluate(e => getComputedStyle(e).boxShadow), 'none', `primary hover feedback ${context}`);
    assert.deepEqual(await submit.evaluate(e=>({style:getComputedStyle(e).outlineStyle,width:getComputedStyle(e).outlineWidth})),focusStyle,`hover preserves focus ${context}`);
    await submit.click();
    await story.getByText('Taxa 1234.500000 · valor -9007199254740993.01 · quantidade 1.25', { exact: true }).waitFor();
    assert.deepEqual(await submitted(), [['taxa','1234.500000'],['valor','-9007199254740993.01'],['quantidade','1.25']], context);
    const axeReady = await story.evaluate(async node => (await window.axe.run(node, { rules: { region: { enabled: false } } })).violations);
    assert.deepEqual(axeReady.map(v => [v.id, v.nodes.map(n => n.target)]), [], `axe valid state ${context}`);
    console.log(`Numeric controls PASS ${context}`);
  }
  // The hover fix is shared by all themes, so assert contrast while hovered in every theme/mode.
  await page.setViewportSize({ width:390, height:900 });
  const story = page.locator(storyId);
  const submit = story.getByRole('button', { name:'Conferir valores' });
  for (const theme of ['Somar','Pista','Prateleira','Casal','Casa']) for (const mode of ['Claro','Escuro']) {
    await page.getByRole('group', {name:'App',exact:true}).getByRole('button',{name:theme,exact:true}).click();
    await page.getByRole('group', {name:'Modo',exact:true}).getByRole('button',{name:mode}).click();
    await submit.scrollIntoViewIfNeeded();
    await page.mouse.move(0,0);
    const before=await submit.evaluate(e=>getComputedStyle(e).backgroundColor);
    await submit.hover();
    assert.equal(await submit.evaluate(e=>getComputedStyle(e).backgroundColor),before,`hover bg ${engine} ${theme} ${mode}`);
    const axeHover=await submit.evaluate(async e=>(await window.axe.run(e.parentElement,{rules:{region:{enabled:false}}})).violations);
    assert.deepEqual(axeHover.map(v=>[v.id,v.nodes.map(n=>n.target)]),[],`hover axe ${engine} ${theme} ${mode}`);
  }
  console.log(`Primary hover contrast PASS ${engine}: 5 themes × 2 modes`);
}

async function standalone() {
  const dist = fileURLToPath(new URL('../gallery/dist/', import.meta.url));
  const server = createServer(async (req,res) => {
    const filename = path.resolve(dist, '.' + new URL(req.url,'http://localhost').pathname);
    const file = filename === dist.replace(/\/$/,'') ? path.join(dist,'index.html') : filename;
    if (!file.startsWith(dist)) return res.writeHead(404).end();
    try {
      const mime = {'.html':'text/html','.css':'text/css','.js':'application/javascript'}[path.extname(file)];
      const content = await readFile(file);
      res.writeHead(200, {'Content-Type':mime ?? 'application/octet-stream'}).end(content);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  let failed = false;
  try {
    for (const engine of (process.env.DS_BROWSERS || 'chromium,firefox,webkit').split(',')) {
      const browserType = {chromium,firefox,webkit}[engine];
      assert.ok(browserType, `Unknown browser: ${engine}`);
      let browser;
      try {
        browser = await browserType.launch({ headless:true,
          ...(engine==='chromium' && process.env.CHROMIUM_EXECUTABLE_PATH ? {executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,args:['--disable-dev-shm-usage']} : {}) });
        const page = await browser.newPage({reducedMotion:'reduce'});
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        await checkNumericControls(page,`http://127.0.0.1:${server.address().port}`,engine);
        assert.deepEqual(errors,[]);
      } catch (e) {
        failed = true;
        console.error(`Numeric controls failed in ${engine}:`,e);
      } finally { await browser?.close(); }
    }
  } finally { await new Promise(resolve => server.close(resolve)); }
  if (failed) process.exitCode = 1;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await standalone();
