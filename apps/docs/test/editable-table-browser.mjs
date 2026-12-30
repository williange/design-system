// Real-browser test of the EditableTable story in the built gallery, not a mock.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, firefox, webkit } from 'playwright';
import axe from 'axe-core';
import { pathToFileURL } from 'node:url';

const widths=[320,390,768,1440];
const screenshotDir=process.env.DS_BROWSER_SCREENSHOTS;
const focusIs=locator=>locator.evaluate(el=>document.activeElement===el);

async function checkAxe(page,story,label){
  await page.addScriptTag({content:axe.source});
  const violations=await story.evaluate(async el=>{
    const r=await window.axe.run(el,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});
    return r.violations.map(v=>({id:v.id,help:v.help,nodes:v.nodes.map(n=>n.target)}));
  });
  assert.deepEqual(violations,[],label+' axe');
}
async function fits(page,story,label){
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true,label+' page overflow');
  assert.equal(await story.locator('.ui-etable').evaluate(el=>el.scrollWidth<=el.clientWidth+2),true,label+' table overflow');
  const editing=story.locator('[data-editing=true]');
  if(await editing.count()){
    const violations=await editing.evaluate(el=>[...el.querySelectorAll('input:not([type=hidden]),button,select')].filter(e=>{const b=e.getBoundingClientRect();return b.width<1||b.left<-1||b.right>innerWidth+1;}).map(e=>e.getAttribute('aria-label')??e.textContent));
    assert.deepEqual(violations,[],label+' clipped editors/buttons');
  }
}
export async function checkEditableTable(page,base,{engine='chromium'}={}){
  if(screenshotDir)await mkdir(screenshotDir,{recursive:true});
  for(const width of widths)for(const mode of ['light','dark']){
    const label=engine+' '+width+' '+mode;
    await page.setViewportSize({width,height:900});
    await page.goto(base);
    const story=page.getByRole('region',{name:'EditableTable: edição por linha',exact:true});
    await story.waitFor();
    const app=width===320||width===768?'Somar':'Prateleira';
    await page.getByRole('group',{name:'App',exact:true}).getByRole('button',{name:app,exact:true}).click();
    await page.getByRole('group',{name:'Modo',exact:true}).getByRole('button',{name:mode==='light'?'Claro':'Escuro',exact:true}).click();
    await page.waitForFunction(m=>document.documentElement.dataset.theme===m,mode);
    await story.locator('.ui-etable').scrollIntoViewIfNeeded();
    const table=story.getByRole('table',{name:'Amostras de demonstração'});
    const edit=story.getByRole('button',{name:'Editar linha 1',exact:true});
    const add=story.getByRole('button',{name:'Adicionar amostra'});
    assert.equal(await table.locator('tbody tr').count(),2);
    await fits(page,story,label+' read');
    await checkAxe(page,story,label+' read');
    await edit.focus();await page.keyboard.press('Enter');
    const nome=story.getByRole('textbox',{name:'Amostra, linha 1'});
    const money=story.getByRole('textbox',{name:'Valor, linha 1'});
    await nome.waitFor();await page.waitForFunction(()=>document.activeElement?.getAttribute('aria-label')==='Amostra, linha 1');
    await fits(page,story,label+' edit');
    await nome.fill('');await money.fill('12.34,56');
    await page.keyboard.press('Control+Enter');
    await story.getByRole('alert').waitFor();assert.equal(await focusIs(nome),true,label+' first invalid focus');
    assert.equal(await money.getAttribute('aria-invalid'),'true');assert.match(await story.getByRole('alert').textContent(),/Confira/);
    await checkAxe(page,story,label+' invalid');
    await nome.fill('Amostra revisada');await money.fill('1.234,57');
    const qty=story.getByRole('spinbutton',{name:'Quantidade, linha 1'});
    await qty.fill('0.10045678');await story.getByLabel('Mês, linha 1').fill('2027-04');
    const select=story.getByRole('combobox',{name:'Situação, linha 1'});
    await select.focus();await page.keyboard.press('Enter');await page.getByRole('listbox').waitFor();
    await page.keyboard.press('Escape');await page.getByRole('listbox').waitFor({state:'hidden'});
    assert.equal(await nome.count(),1,label+' select escape should not cancel row');
    await select.focus();await page.keyboard.press('Enter');await page.getByRole('listbox').waitFor();
    await page.waitForFunction(()=>document.activeElement?.getAttribute('role')==='option');
    await page.keyboard.press('End');
    await page.waitForFunction(()=>document.activeElement?.textContent.includes('Pendente'));
    await page.keyboard.press('Enter');
    await page.getByRole('listbox').waitFor({state:'hidden'});
    assert.match(await select.textContent(),/Pendente/,label+' select keyboard value');
    await fits(page,story,label+' edited');
    if(screenshotDir&&(width===320||width===1440)&&mode==='light'){
      await nome.scrollIntoViewIfNeeded();await page.screenshot({path:path.join(screenshotDir,'editable-row-'+engine+'-'+width+'.png')});
    }
    await nome.focus();await page.keyboard.press('Enter');
    await story.getByText('Amostra revisada',{exact:true}).waitFor();
    assert.equal(await focusIs(edit),true,label+' saved focus');
    assert.equal(await table.locator('tbody tr').count(),2);
    await story.getByText('0.10045678',{exact:true}).waitFor();
    await story.getByText('04/2027',{exact:true}).waitFor();
    await add.focus();await page.keyboard.press('Enter');
    const newName=story.getByRole('textbox',{name:'Amostra, linha 3'});
    await newName.waitFor();assert.equal(await focusIs(newName),true,label+' add focus');
    await newName.fill('Não gravada');await page.keyboard.press('Escape');
    await newName.waitFor({state:'hidden'});assert.equal(await focusIs(add),true,label+' cancel focus');
    assert.equal(await table.locator('tbody tr').count(),2);
    await add.click();await newName.fill('Terceira fictícia');
    await story.getByRole('spinbutton',{name:'Quantidade, linha 3'}).fill('0');
    await story.getByRole('textbox',{name:'Valor, linha 3'}).fill('20,50');
    await story.getByRole('button',{name:'Salvar',exact:true}).click();
    await story.getByText('Terceira fictícia',{exact:true}).waitFor();
    assert.equal(await table.locator('tbody tr').count(),3);
    assert.equal(await focusIs(story.getByRole('button',{name:'Editar linha 3'})),true);
    await story.getByRole('button',{name:'Remover linha 3'}).click();
    assert.equal(await table.locator('tbody tr').count(),2);
    assert.equal(await focusIs(story.getByRole('button',{name:'Editar linha 2'})),true);
    await fits(page,story,label+' final');await checkAxe(page,story,label+' final');
    console.log('EditableTable PASS',label,'validate, add/edit/save/cancel, keyboard, select portal, precise numbers, responsive, axe');
  }
}

if(import.meta.url===pathToFileURL(process.argv[1]??'').href){
  const dist=fileURLToPath(new URL('../gallery/dist/',import.meta.url));
  const server=createServer(async (req,res)=>{
    const filename=path.resolve(dist,'.'+new URL(req.url,'http://localhost').pathname);
    const file=filename===dist.replace(/\/$/,'')?path.join(dist,'index.html'):filename;
    if(!file.startsWith(dist)){res.writeHead(404).end();return;}
    try{const content=await readFile(file);const type={'.html':'text/html','.css':'text/css','.js':'application/javascript'}[path.extname(file)];res.writeHead(200,{'Content-Type':type??'application/octet-stream'}).end(content);}catch{res.writeHead(404).end();}
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const base='http://127.0.0.1:'+server.address().port;
  const engines=(process.env.DS_EDITABLE_ENGINES??'chromium').split(',');
  try{
    for(const engine of engines){
      const type={chromium,firefox,webkit}[engine];
      assert.ok(type,'unknown engine');
      const browser=await type.launch({headless:true,...(engine==='chromium'&&process.env.CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.CHROMIUM_EXECUTABLE_PATH,args:['--no-sandbox','--disable-dev-shm-usage']}: {})});
      try{
        const page=await browser.newPage({viewport:{width:320,height:900},reducedMotion:'reduce'});
        const errors=[];page.on('pageerror',e=>errors.push(e.message));
        await checkEditableTable(page,base,{engine});assert.deepEqual(errors,[]);
      }finally{await browser.close();}
    }
  }finally{await new Promise(r=>server.close(r));}
}
