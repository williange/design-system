import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { EditableTable, Input, type EditableColumn } from '../src';
import { expectNoA11yViolations } from './axe';

type R={id:string; nome:string; qtd:number|null; cents:number|null; mes:string; data:string; status:string; note:string};
const original:R={id:'1',nome:'Amostra A',qtd:1.234567,cents:123456,mes:'2027-01',data:'2027-01-01',status:'pronto',note:'interno'};
const fresh=():R=>({id:'2',nome:'',qtd:null,cents:null,mes:'',data:'',status:'',note:'novo'});
const columns:EditableColumn<R>[]=[
 {key:'nome',header:'Nome',required:true},
 {key:'qtd',header:'Quantidade',type:'number',min:0,step:'any',required:true},
 {key:'cents',header:'Valor',type:'currency',required:true},
 {key:'mes',header:'Mês',type:'month'},
 {key:'data',header:'Data',type:'date'},
 {key:'status',header:'Situação',type:'select',options:[{value:'pronto',label:'Pronto'},{value:'pendente',label:'Pendente'}],required:true}
];
const edit=()=>screen.getByRole('button',{name:'Editar linha 1'});
const save=()=>screen.getByRole('button',{name:'Salvar'});
const cancel=()=>screen.getByRole('button',{name:'Cancelar'});
const name=()=>screen.getByLabelText('Nome, linha 1');
function T({emit=()=>{},onCommit}:{emit?:(rows:R[])=>void;onCommit?:(rows:R[])=>Promise<void>}={}){
 const [rows,set]=useState([original]);
 return <EditableTable caption="Tabela fictícia" editMode="row" rows={rows} columns={columns} newRow={fresh} minRows={1} onRowsChange={async r=>{await onCommit?.(r);emit(r);set(r);}} footer={{cents:rows.reduce((n,r)=>n+(r.cents??0),0)}}/>;
}
describe('EditableTable por linha',()=>{
 it('edita rascunho sem alterar linhas; Esc restaura foco e o valor original',async()=>{
  const u=userEvent.setup(), fn=vi.fn();render(<T emit={fn}/>);
  expect(screen.getByRole('table',{name:'Tabela fictícia'})).toBeInTheDocument();
  expect(screen.getByText('Amostra A')).toBeInTheDocument();await u.click(edit());
  await waitFor(()=>expect(name()).toHaveFocus());await u.clear(name());await u.type(name(),'Alterada');
  expect(fn).not.toHaveBeenCalled();await u.keyboard('{Escape}');
  expect(screen.getByText('Amostra A')).toBeInTheDocument();expect(edit()).toHaveFocus();expect(fn).not.toHaveBeenCalled();
  await expectNoA11yViolations();
 });
 it('salva uma vez, preserva precisão, centavos, data, mês e propriedades não exibidas',async()=>{
  const u=userEvent.setup(),fn=vi.fn();render(<T emit={fn}/>);await u.click(edit());
  await u.clear(name());await u.type(name(),'Amostra B');
  const q=screen.getByLabelText('Quantidade, linha 1');await u.clear(q);await u.type(q,'0.10045678');
  const v=screen.getByLabelText('Valor, linha 1');await u.clear(v);await u.type(v,'1.234,57');
  fireEvent.change(screen.getByLabelText('Mês, linha 1'),{target:{value:'2027-04'}});
  fireEvent.change(screen.getByLabelText('Data, linha 1'),{target:{value:'2027-04-15'}});
  expect(fn).not.toHaveBeenCalled();await u.click(save());
  await waitFor(()=>expect(fn).toHaveBeenCalledTimes(1));
  expect(fn).toHaveBeenLastCalledWith([{...original,nome:'Amostra B',qtd:.10045678,cents:123457,mes:'2027-04',data:'2027-04-15'}]);expect(edit()).toHaveFocus();
 });
 it('preserva até o maior inteiro seguro de centavos, sem arredondar na apresentação',async()=>{
  const u=userEvent.setup(),fn=vi.fn();
  const row={...original,cents:Number.MAX_SAFE_INTEGER};
  render(<EditableTable caption="Tabela" editMode="row" columns={columns} rows={[row]} onRowsChange={fn}/>);
  expect(screen.getByText('R$ 90.071.992.547.409,91')).toBeInTheDocument();
  await u.click(edit());expect(screen.getByLabelText('Valor, linha 1')).toHaveValue('90.071.992.547.409,91');await u.click(save());
  await waitFor(()=>expect(fn).toHaveBeenLastCalledWith([row]));
 });
 it('recusa campo obrigatório e texto monetário inválido, associa erro e foca no primeiro',async()=>{
  const u=userEvent.setup(),fn=vi.fn();render(<T emit={fn}/>);await u.click(edit());
  await u.clear(name());const v=screen.getByLabelText('Valor, linha 1');await u.clear(v);await u.type(v,'12.34,56');await u.click(save());
  expect(fn).not.toHaveBeenCalled();expect(name()).toHaveFocus();expect(name()).toHaveAttribute('aria-invalid','true');
  expect(name()).toHaveAccessibleDescription('Campo obrigatório.');expect(v).toHaveAccessibleDescription('Informe um valor monetário válido.');
  await expectNoA11yViolations();
  await u.type(name(),'Corrigida');await u.clear(v);await u.type(v,'10,50');await u.click(save());
  await waitFor(()=>expect(fn).toHaveBeenCalledTimes(1));
 });
 it('não grava valor anteriormente válido ao digitar texto monetário inválido nem negativo',async()=>{
  const u=userEvent.setup(),fn=vi.fn();render(<T emit={fn}/>);await u.click(edit());
  const v=screen.getByLabelText('Valor, linha 1');await u.clear(v);await u.type(v,'-15');await u.click(save());
  expect(v).toHaveAccessibleDescription('Informe um valor não negativo.');expect(fn).not.toHaveBeenCalled();
  await u.clear(v);await u.type(v,'invalido');await u.click(save());expect(fn).not.toHaveBeenCalled();
 });
 it('adiciona apenas no Salvar, descarta linha nova e preserva minRows',async()=>{
  const u=userEvent.setup(),fn=vi.fn();render(<T emit={fn}/>);const add=screen.getByRole('button',{name:'Adicionar linha'});
  expect(screen.getByRole('button',{name:'Remover linha 1'})).toBeDisabled();await u.click(add);expect(screen.getByLabelText('Nome, linha 2')).toHaveFocus();
  expect(fn).not.toHaveBeenCalled();await u.click(cancel());expect(add).toHaveFocus();await u.click(add);
  await u.type(screen.getByLabelText('Nome, linha 2'),'B');await u.type(screen.getByLabelText('Quantidade, linha 2'),'0');await u.type(screen.getByLabelText('Valor, linha 2'),'22');
  const select=screen.getByRole('combobox',{name:'Situação, linha 2'});await u.click(select);await u.click(screen.getByRole('option',{name:'Pronto'}));
  await u.click(save());await waitFor(()=>expect(fn).toHaveBeenCalledTimes(1));
  expect(fn.mock.calls[0][0][1]).toMatchObject({id:'2',nome:'B',qtd:0,cents:2200,status:'pronto'});
  expect(screen.getByRole('button',{name:'Editar linha 2'})).toHaveFocus();
  await u.click(screen.getByRole('button',{name:'Remover linha 2'}));await waitFor(()=>expect(fn).toHaveBeenCalledTimes(2));
  expect(edit()).toHaveFocus();
 });
 it('não sobrescreve uma linha editável alterada externamente durante o rascunho',async()=>{
  const u=userEvent.setup(),fn=vi.fn();
  const view=render(<EditableTable caption="Tabela" editMode="row" columns={columns} rows={[original]} onRowsChange={fn}/>);
  await u.click(edit());await u.clear(name());await u.type(name(),'Local');
  view.rerender(<EditableTable caption="Tabela" editMode="row" columns={columns} rows={[{...original,nome:'Remoto'}]} onRowsChange={fn}/>);
  await u.click(save());expect(fn).not.toHaveBeenCalled();expect(screen.getByRole('alert')).toHaveTextContent('A linha mudou');
  await u.click(cancel());expect(screen.getByText('Remoto')).toBeInTheDocument();
 });
 it('mescla propriedades não editáveis atualizadas externamente',async()=>{
  const u=userEvent.setup(),fn=vi.fn();
  const v=render(<EditableTable caption="Tabela" editMode="row" columns={columns} rows={[original]} onRowsChange={fn}/>);
  await u.click(edit());v.rerender(<EditableTable caption="Tabela" editMode="row" columns={columns} rows={[{...original,note:'atualizado'}]} onRowsChange={fn}/>);
  await u.clear(name());await u.type(name(),'Local');await u.click(save());
  await waitFor(()=>expect(fn).toHaveBeenLastCalledWith([{...original,nome:'Local',note:'atualizado'}]));
 });
 it('preserva rascunho e não anuncia sucesso se o callback assíncrono falhar',async()=>{
  const u=userEvent.setup(),callback=vi.fn().mockRejectedValue(new Error('falha'));
  render(<T onCommit={callback}/>);await u.click(edit());await u.clear(name());await u.type(name(),'Rever');
  await u.click(save());await waitFor(()=>expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível salvar'));
  expect(name()).toHaveValue('Rever');expect(screen.getByRole('status')).not.toHaveTextContent('Linha salva');expect(cancel()).toBeEnabled();
 });
 it('Enter confirma e evita disparar formulário externo; validação customizada',async()=>{
  const u=userEvent.setup(),fn=vi.fn(),submit=vi.fn(e=>e.preventDefault());
  const cols:EditableColumn<R>[]=columns.map(c=>c.key==='nome'?{...c,validate:v=>typeof v==='string'&&v.length<2?'Muito curto.':undefined}:c);
  render(<form onSubmit={submit}><EditableTable caption="Tabela" editMode="row" columns={cols} rows={[original]} onRowsChange={fn}/></form>);
  await u.click(edit());await u.clear(name());await u.type(name(),'X{Enter}');expect(fn).not.toHaveBeenCalled();expect(name()).toHaveAccessibleDescription('Muito curto.');
  await u.type(name(),'Y{Enter}');await waitFor(()=>expect(fn).toHaveBeenCalledTimes(1));expect(submit).not.toHaveBeenCalled();
 });
 it('bloqueia erro relatado por editor customizado mesmo que o último valor esteja válido',async()=>{
  const u=userEvent.setup(),fn=vi.fn();const cols:EditableColumn<R>[]=[{key:'nome',header:'Nome',renderEditor:ctx=><Input id={ctx.id} aria-label={ctx.label} defaultValue={String(ctx.value)} onChange={e=>{if(e.target.value==='!')ctx.reportError('Texto inválido.');else{ctx.reportError();ctx.onChange(e.target.value);}}}/> }];
  render(<EditableTable caption="Tabela" editMode="row" columns={cols} rows={[original]} onRowsChange={fn}/>);await u.click(edit());await u.clear(name());await u.type(name(),'!');await u.click(save());expect(fn).not.toHaveBeenCalled();expect(screen.getByText('Texto inválido.')).toBeInTheDocument();
  await u.clear(name());await u.type(name(),'Corrigido');await u.click(save());await waitFor(()=>expect(fn).toHaveBeenCalledTimes(1));
 });
 it('renderEditor e renderCell usam valor controlado, id nunca é editável, identificador único',async()=>{
  const u=userEvent.setup(),fn=vi.fn();
  const cols:EditableColumn<R>[]=[{key:'id',header:'Código'},{key:'nome',header:'Nome',renderCell:r=><strong>{r.nome}</strong>,
   renderEditor:ctx=><Input id={ctx.id} aria-label={ctx.label} invalid={ctx.invalid} aria-describedby={ctx.describedBy} required={ctx.required} disabled={ctx.disabled} value={String(ctx.value)} onChange={e=>ctx.onChange(e.target.value)}/> }];
  render(<EditableTable caption="Tabela" editMode="row" columns={cols} rows={[original]} onRowsChange={fn} newRow={()=>original}/>);
  await u.click(screen.getByRole('button',{name:'Adicionar linha'}));expect(screen.getByRole('alert')).toHaveTextContent('identificador único');expect(fn).not.toHaveBeenCalled();
  await u.click(edit());expect(screen.queryByLabelText('Código, linha 1')).toBeNull();await u.clear(name());await u.type(name(),'Custom');await u.click(save());await waitFor(()=>expect(fn).toHaveBeenCalledTimes(1));
 });
});
