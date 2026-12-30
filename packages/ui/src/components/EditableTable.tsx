import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { parseBRL } from '../lib/money';
import { PlusIcon, TrashIcon } from '../lib/icons';
import { Button } from './Button';
import { CurrencyInput } from './Forms';
import { Input } from './Input';
import { Select } from './Select';

/** Use os atributos fornecidos no controle focalizável do editor customizado. */
export interface EditableCellEditorContext<R> {
  row: R;
  value: R[keyof R];
  onChange: (value: R[keyof R]) => void;
  id: string;
  label: string;
  invalid: boolean;
  required: boolean;
  disabled: boolean;
  describedBy?: string;
  /** Informe erro de texto local incompleto/inválido; limpe com undefined quando corrigir. */
  reportError: (message?: string) => void;
}

/* ---------------------------------------------------------------- EditableTable */

export interface EditableColumn<R> {
  key: keyof R & string;
  header: string;
  /** `text`, `number`, `currency` (centavos, aceita 1.234,56), `select` ou `date`. */
  type?: 'text' | 'number' | 'currency' | 'select' | 'date' | 'month';
  /** Opções do modo por linha: valor exibido, validação e editor personalizado. */
  readOnly?: boolean;
  min?: number;
  max?: number;
  step?: number | 'any';
  allowNegative?: boolean;
  renderCell?: (row: R) => ReactNode;
  validate?: (value: R[keyof R], row: R) => string | undefined;
  renderEditor?: (ctx: EditableCellEditorContext<R>) => ReactNode;
  options?: { value: string; label: string }[];
  placeholder?: string;
  /** Largura (CSS), ex.: "8rem". */
  width?: string;
  required?: boolean;
}
export interface EditableTableProps<R extends { id: string }> {
  /** Título da tabela (caption) — também dá nome aos campos: "Valor, linha 2". */
  caption: ReactNode;
  columns: EditableColumn<R>[];
  rows: R[];
  /** No modo por linha pode retornar Promise; uma rejeição mantém o rascunho. */
  onRowsChange: (rows: R[]) => void;
  /** Linha nova vazia (com id único). Sem ela, não há botão de adicionar. */
  newRow?: () => R;
  addLabel?: string;
  /** Mínimo de linhas (não deixa remover abaixo disso). */
  minRows?: number;
  /** Linha de total embaixo, por coluna. */
  footer?: Partial<Record<keyof R & string, ReactNode>>;
  className?: string;
  /** O modo padrão preserva edição imediata. Em "row", só Salvar confirma o rascunho. */
  editMode?: 'immediate' | 'row';
  /** Empilha os campos no modo por linha quando o contêiner é estreito; padrão 720. */
  stackAt?: 480 | 560 | 720 | false;
  /** Mensagem de erro ao salvar/remover; dados e rascunho são de responsabilidade do consumidor. */
  onError?: (error: unknown) => string;
}
/** Tabela de campos editáveis com adicionar e remover linhas (ex.: rendimentos, dependentes, bens). Controlada. */
function ImmediateEditableTable<R extends { id: string }>({ caption, columns, rows, onRowsChange, newRow, addLabel = 'Adicionar linha', minRows = 0, footer, className }: EditableTableProps<R>) {
  const capText = typeof caption === 'string' ? caption : 'Tabela';
  const set = (i: number, key: keyof R, v: unknown) => onRowsChange(rows.map((r, j) => (j === i ? { ...r, [key]: v } : r)));
  const add = () => newRow && onRowsChange([...rows, newRow()]);
  const remove = (i: number) => onRowsChange(rows.filter((_, j) => j !== i));
  return (
    <div className={cn('ui-etable', className)}>
      <div className="ui-table-wrap" tabIndex={0} role="region" aria-label={capText}>
        <table className="ui-table ui-etable__table">
          <caption className="ui-table__caption">{caption}</caption>
          <thead>
            <tr>
              {columns.map((c) => <th key={c.key} scope="col" style={{ width: c.width }} className={c.type === 'currency' || c.type === 'number' ? 'ui-num' : undefined}>{c.header}{c.required && <span className="ui-label__req" aria-hidden="true"> *</span>}</th>)}
              <th scope="col" className="ui-etable__actions"><span className="ui-sr-only">Ações</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={columns.length + 1} className="ui-etable__empty">Nenhuma linha ainda.</td></tr>}
            {rows.map((r, i) => (
              <tr key={r.id}>
                {columns.map((c) => {
                  const name = `${c.header}, linha ${i + 1}`;
                  const v = r[c.key] as unknown;
                  return (
                    <td key={c.key}>
                      {c.type === 'currency' ? (
                        <CurrencyInput aria-label={name} value={(v as number | null) ?? null} onValueChange={(x) => set(i, c.key, x)} required={c.required} />
                      ) : c.type === 'select' ? (
                        <Select aria-label={name} options={c.options ?? []} value={(v as string) ?? ''} onValueChange={(x) => set(i, c.key, x)} placeholder={c.placeholder ?? 'Escolha'} />
                      ) : (
                        <input className="ui-input" aria-label={name} type={c.type === 'number' ? 'number' : c.type === 'date' || c.type === 'month' ? c.type : 'text'}
                          inputMode={c.type === 'number' ? 'decimal' : undefined} placeholder={c.placeholder} required={c.required}
                          value={(v as string | number | undefined) ?? ''}
                          onChange={(e) => set(i, c.key, c.type === 'number' ? (e.target.value === '' ? null : Number(e.target.value)) : e.target.value)} />
                      )}
                    </td>
                  );
                })}
                <td className="ui-etable__actions">
                  <button type="button" className="ui-icon-btn" aria-label={`Remover linha ${i + 1}`} disabled={rows.length <= minRows} onClick={() => remove(i)}><TrashIcon /></button>
                </td>
              </tr>
            ))}
          </tbody>
          {footer && (
            <tfoot>
              <tr>{columns.map((c, j) => (j === 0 && footer[c.key] == null ? <th key={c.key} scope="row">Total</th> : <td key={c.key} className={c.type === 'currency' || c.type === 'number' ? 'ui-num' : undefined}>{footer[c.key]}</td>))}<td /></tr>
            </tfoot>
          )}
        </table>
      </div>
      {newRow && <Button variant="secondary" size="sm" onClick={add} className="ui-etable__add"><PlusIcon aria-hidden="true" /> {addLabel}</Button>}
    </div>
  );
}

type Draft<R> = { original: R | null; row: R; raw: Record<string, string> };
type Errors = Record<string,string>;
type Target = {kind:'field'; key?:string} | {kind:'edit'; id:string} | {kind:'add'};

function isEditable<R>(c: EditableColumn<R>) { return c.key !== 'id' && !c.readOnly; }
/** Não converte centavos em reais de ponto flutuante: mantém todos os dígitos seguros. */
function centsText(cents:number){
  if(!Number.isSafeInteger(cents))return String(cents);
  const abs=BigInt(Math.abs(cents));
  const whole=(abs/100n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'.');
  return (cents<0?'-':'')+whole+','+(abs%100n).toString().padStart(2,'0');
}
function display<R>(c: EditableColumn<R>, row: R) {
  if (c.renderCell) return c.renderCell(row);
  const v = row[c.key];
  if (v == null || v === '') return '—';
  if (c.type === 'currency' && typeof v === 'number') {const text=centsText(v);return v<0?'-R$ '+text.slice(1):'R$ '+text;}
  if (c.type === 'select') return c.options?.find(o=>o.value===v)?.label ?? String(v);
  if ((c.type==='date'||c.type==='month') && typeof v==='string') {
    const parts=v.split('-');
    if (parts.length===3) return parts[2]+'/'+parts[1]+'/'+parts[0];
    if (parts.length===2) return parts[1]+'/'+parts[0];
  }
  return String(v);
}
function fromRow<R>(row: R, columns: EditableColumn<R>[], original: R|null): Draft<R> {
  const raw: Record<string,string> = {};
  for(const c of columns) {
    if(!isEditable(c)||c.renderEditor||c.type==='select')continue;
    const v = row[c.key];
    raw[c.key] = c.type === 'currency' && typeof v==='number' ? centsText(v) : String(v ?? '');
  }
  return { original, row:{...row}, raw };
}

/** Parseia o rascunho textual, sem salvar o último valor válido quando o texto atual é inválido. */
function parseCell<R>(c: EditableColumn<R>, d: Draft<R>): {value: unknown; error?: string} {
  let value: unknown = d.row[c.key];
  if (!c.renderEditor && c.type!=='select') {
    const raw = d.raw[c.key]??'';
    if (c.type==='currency') {
      const token=raw.trim().replace(/^R\$\s*/,'');
      if (!token) value=null;
      else {
        // Formato pt-BR com agrupamento válido, ou ponto decimal sem milhar.
        const valid=/^[-−]?(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$|^[-−]?\d+\.\d{1,2}$|^[-−]?[,.]\d{1,2}$/.test(token);
        const cents=valid?parseBRL(token):null;
        if (cents==null||!Number.isSafeInteger(cents)) return {value:null,error:'Informe um valor monetário válido.'};
        if(cents<0&&!c.allowNegative)return {value:null,error:'Informe um valor não negativo.'};
        value=cents;
      }
    } else if(c.type==='number') {
      if(!raw.trim())value=null;
      else {
        const n=Number(raw);
        if(!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?$/i.test(raw.trim())||!Number.isFinite(n))return {value:null,error:'Informe um número válido.'};
        value=n;
      }
    } else value=raw;
  }
  const empty=value==null|| (typeof value==='string'&&value.trim()==='');
  if(c.required&&empty)return {value,error:'Campo obrigatório.'};
  if(empty)return {value};
  if((c.type==='number'||c.type==='currency')&&(typeof value!=='number'||!Number.isFinite(value)))return {value,error:'Informe um número válido.'};
  if(typeof value==='number'){
    if(c.min!=null&&value<c.min)return {value,error:'Valor mínimo: '+c.min+'.'};
    if(c.max!=null&&value>c.max)return {value,error:'Valor máximo: '+c.max+'.'};
    if(c.type==='currency'&&!Number.isSafeInteger(value))return {value,error:'Informe centavos inteiros.'};
    if(c.type==='currency'&&value<0&&!c.allowNegative)return {value,error:'Informe um valor não negativo.'};
    if(typeof c.step==='number'&&c.step>0){
      const delta=(value-(c.min??0))/c.step;
      if(Math.abs(delta-Math.round(delta))>1e-8)return {value,error:'Use incrementos de '+c.step+'.'};
    }
  }
  if(c.type==='date'){
    if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)||!Number.isFinite(Date.parse(value))||new Date(value).toISOString().slice(0,10)!==value)
      return {value,error:'Informe uma data válida.'};
  }
  if(c.type==='month'&&(typeof value!=='string'||!/^\d{4}-(0[1-9]|1[0-2])$/.test(value)))return {value,error:'Informe um mês válido (AAAA-MM).'};
  if(c.type==='select'&&!c.options?.some(o=>o.value===value))return {value,error:'Escolha uma opção válida.'};
  return {value};
}

/** Modo explícito: só emite linhas confirmadas; um rascunho por tabela. */
function RowEditableTable<R extends {id:string}>({
  caption,columns,rows,onRowsChange,newRow,addLabel='Adicionar linha',minRows=0,
  footer,className,stackAt=720,onError
}:EditableTableProps<R>){
  const uid=useId();
  const root=useRef<HTMLDivElement>(null);
  const [draft,setDraft]=useState<Draft<R>|null>(null);
  const [errors,setErrors]=useState<Errors>({});
  const [message,setMessage]=useState('');
  const [status,setStatus]=useState('');
  const [busy,setBusy]=useState(false);
  const saving=useRef(false);
  const customErrors=useRef<Errors>({});
  const focus=useRef<Target|null>(null);
  const addRef=useRef<HTMLButtonElement>(null);
  const fields=columns.filter(isEditable);
  const idx=draft?.original?rows.findIndex(r=>r.id===draft.original!.id):rows.length;
  const rowExists=!!draft?.original&&idx>=0;
  const isNew=!!draft&&!draft.original;
  const rowNumber=idx>=0?idx+1:rows.length+1;

  function focusNow(target:Target) {
    const el=root.current;
    if(target.kind==='add'){(addRef.current??el?.querySelector<HTMLButtonElement>('button[data-et-edit]')??el?.querySelector<HTMLElement>('.ui-table-wrap'))?.focus();return;}
    if(target.kind==='edit'){
      const button=Array.from(el?.querySelectorAll<HTMLButtonElement>('button[data-et-edit]')??[]).find(b=>b.dataset.etEdit===target.id);
      (button??addRef.current??el?.querySelector<HTMLButtonElement>('button[data-et-edit]')??el?.querySelector<HTMLElement>('.ui-table-wrap'))?.focus();return;
    }
    const field=Array.from(el?.querySelectorAll<HTMLElement>('[data-et-field]')??[]).find(e=>!target.key||e.dataset.etField===target.key);
    (field?.querySelector<HTMLElement>('input:not([type=hidden]),button:not(:disabled),select,textarea,[tabindex="0"]')??el?.querySelector<HTMLButtonElement>('button[data-et-save]'))?.focus();
  }
  useEffect(()=>{
    if(focus.current&&!busy){const target=focus.current;focus.current=null;focusNow(target);}
  },[draft,busy,rows,errors]); // after the DOM reflects the active row and error state

  function start(row:R, original:R|null){
    if(draft||saving.current)return;
    if(!row.id?.trim()||(!original&&rows.some(r=>r.id===row.id))){setMessage('A nova linha precisa de um identificador único.');return;}
    customErrors.current={};
    setErrors({});setMessage('');setStatus(original?'Linha em edição.':'Nova linha em edição.');focus.current={kind:'field'};
    setDraft(fromRow(row,columns,original?{...original}:null));
  }
  function cancel(){
    if(!draft||saving.current)return;
    focus.current=draft.original?{kind:'edit',id:draft.original.id}:{kind:'add'};
    customErrors.current={};
    setDraft(null);setErrors({});setMessage('');setStatus('Edição cancelada. Nenhuma alteração aplicada.');
  }
  function change(key:string,value:unknown,raw=false){
    setDraft(d=>d?raw?{...d,raw:{...d.raw,[key]:String(value)}}:{...d,row:{...d.row,[key]:value}}:d);
    setErrors(e=>{const n={...e};delete n[key];return n;});
    setMessage('');
  }

  async function commit(){
    if(!draft||saving.current)return;
    setMessage('');
    const current=draft.original?rows.find(r=>r.id===draft.original!.id):undefined;
    if(draft.original&&(!current||fields.some(c=>!Object.is(current[c.key],draft.original![c.key])))){
      setMessage('A linha mudou desde o início da edição. Cancele e abra novamente para evitar sobrescrever alterações.');return;
    }
    if(!draft.original&&rows.some(r=>r.id===draft.row.id)){
      setMessage('Já existe uma linha com este identificador. Cancele e adicione outra.');return;
    }
    const next={...(current??draft.row)};
    const errs:Errors={};
    for(const c of fields){
      const {value,error}=parseCell(c,draft);
      if(error)errs[c.key]=error;
      else (next as Record<string,unknown>)[c.key]=value;
    }
    for(const c of fields) if(!errs[c.key]&&c.validate){const error=c.validate(next[c.key],next);if(error)errs[c.key]=error;}
    // Native numeric/date controls can display a bad intermediate value while reporting an empty string.
    for(const c of fields){
      const host=Array.from(root.current?.querySelectorAll<HTMLElement>('[data-et-field]')??[]).find(e=>e.dataset.etField===c.key);
      const input=host?.querySelector<HTMLInputElement>('input:not([type=hidden])');
      if(input?.validity.badInput)errs[c.key]??='Informe um valor válido.';
      if(c.renderEditor && customErrors.current[c.key]) errs[c.key]??=customErrors.current[c.key]!;
      else if(c.renderEditor && !errors[c.key] && host?.querySelector('[aria-invalid=true]')) errs[c.key]??='Confira este campo.';
    }
    setErrors(errs);
    if(Object.keys(errs).length){
      setMessage('Confira os campos destacados antes de salvar.');
      focus.current={kind:'field',key:fields.find(c=>errs[c.key])?.key};return;
    }
    saving.current=true;setBusy(true);
    try{
      await onRowsChange(draft.original?rows.map(r=>r.id===draft.original!.id?next:r):[...rows,next]);
      focus.current={kind:'edit',id:next.id};
      customErrors.current={};
      setDraft(null);setStatus('Linha salva.');
    }catch(error){setMessage(onError?.(error)??'Não foi possível salvar. O rascunho continua disponível.');}
    finally{saving.current=false;setBusy(false);}
  }

  async function remove(row:R,index:number){
    if(draft||saving.current||rows.length<=minRows)return;
    const adjacent=rows[index+1]??rows[index-1];
    saving.current=true;setBusy(true);setMessage('');
    try{
      await onRowsChange(rows.filter(r=>r.id!==row.id));
      focus.current=adjacent?{kind:'edit',id:adjacent.id}:{kind:'add'};
      setStatus('Linha removida.');
    }catch(error){setMessage(onError?.(error)??'Não foi possível remover a linha.');}
    finally{saving.current=false;setBusy(false);}
  }

  function keyboard(e:KeyboardEvent<HTMLDivElement>){
    if(!draft||busy||e.defaultPrevented||e.nativeEvent.isComposing)return;
    const target=e.target as HTMLElement;
    // Um Select aberto tem seu próprio comportamento de Escape/Enter, inclusive em portal.
    if(target.closest('[role=listbox], [data-state=open][role=combobox]'))return;
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();cancel();}
    if(e.key==='Enter'&&(e.ctrlKey||e.metaKey||(target.tagName==='INPUT'&&!['date','month'].includes((target as HTMLInputElement).type)))){
      e.preventDefault();e.stopPropagation();void commit();
    }
  }

  function editor(c:EditableColumn<R>){
    const id=uid+'-'+c.key, error=errors[c.key], label=c.header+', linha '+rowNumber;
    const props={id,'aria-label':label,'aria-describedby':error?id+'-error':undefined,invalid:!!error,required:c.required,disabled:busy};
    let control:ReactNode;
    if(c.renderEditor)control=c.renderEditor({row:draft!.row,value:draft!.row[c.key],onChange:v=>change(c.key,v),id,label,invalid:!!error,required:!!c.required,disabled:busy,describedBy:props['aria-describedby'],reportError:message=>{if(message)customErrors.current[c.key]=message;else delete customErrors.current[c.key];}});
    else if(c.type==='select')control=<Select {...props} options={c.options??[]} value={String(draft!.row[c.key]??'')} placeholder={c.placeholder??'Escolha'} onValueChange={v=>change(c.key,v)}/>;
    else control=<Input {...props} type={c.type==='date'||c.type==='month'||c.type==='number'?c.type:'text'}
      prefix={c.type==='currency'?'R$':undefined} inputMode={c.type==='currency'||c.type==='number'?'decimal':undefined}
      step={c.type==='number'?c.step??'any':undefined} min={c.type==='number'?c.min:undefined} max={c.type==='number'?c.max:undefined}
      placeholder={c.placeholder} value={draft!.raw[c.key]??''} onChange={e=>change(c.key,e.target.value,true)}/>;
    return <div data-et-field={c.key} className="ui-etable__editor">
      {control}
      {error&&<span className="ui-field__error" id={id+'-error'}>{error}</span>}
    </div>;
  }
  const currentMissing=!!draft?.original&&!rowExists;
  const saveActions=<div className="ui-etable__buttons">
    <Button data-et-save loading={busy} onClick={()=>void commit()} disabled={currentMissing}>Salvar</Button>
    <Button variant="secondary" disabled={busy} onClick={cancel}>Cancelar</Button>
  </div>;
  const renderDraft=(row:R,key:string)=><tr role="row" key={key} data-editing="true">
    {columns.map(c=><td role="cell" key={c.key} headers={uid+'-h-'+c.key}>
      <span className="ui-etable__mobile-label" aria-hidden="true">{c.header}{c.required?' *':''}</span>
      {isEditable(c)?editor(c):<span className="ui-etable__value">{display(c,row)}</span>}
    </td>)}
    <td role="cell" className="ui-etable__actions" headers={uid+'-actions'}>{saveActions}</td>
  </tr>;

  return <div ref={root} onKeyDown={keyboard} className={cn('ui-etable','ui-etable--row',stackAt&&'ui-etable--at-'+stackAt,className)} aria-busy={busy||undefined}>
    <div className="ui-table-wrap" tabIndex={0} role="region" aria-labelledby={uid+'-cap'}>
      <table role="table" className="ui-table ui-etable__table" aria-labelledby={uid+'-cap'}>
        <caption id={uid+'-cap'} className="ui-table__caption">{caption}</caption>
        <thead role="rowgroup"><tr role="row">
          {columns.map(c=><th role="columnheader" id={uid+'-h-'+c.key} key={c.key} scope="col" style={{width:c.width}}>{c.header}{c.required&&<span aria-hidden="true" className="ui-label__req"> *</span>}</th>)}
          <th role="columnheader" id={uid+'-actions'} scope="col" className="ui-etable__actions">Ações</th>
        </tr></thead>
        <tbody role="rowgroup">
          {!rows.length&&!draft&&<tr role="row"><td role="cell" colSpan={columns.length+1} className="ui-etable__empty">Nenhuma linha ainda.</td></tr>}
          {rows.map((r,i)=>draft?.original?.id===r.id?renderDraft(draft.row,r.id):<tr role="row" key={r.id}>
            {columns.map(c=><td role="cell" key={c.key} headers={uid+'-h-'+c.key} className={c.type==='number'||c.type==='currency'?'ui-num':undefined}>
              <span className="ui-etable__mobile-label" aria-hidden="true">{c.header}</span>
              <span className="ui-etable__value">{display(c,r)}</span>
            </td>)}
            <td role="cell" className="ui-etable__actions" headers={uid+'-actions'}><div className="ui-etable__buttons">
              <Button variant="secondary" data-et-edit={r.id} disabled={!!draft||busy} aria-label={'Editar linha '+(i+1)} onClick={()=>start(r,r)}>Editar</Button>
              <Button variant="ghost" disabled={!!draft||busy||rows.length<=minRows} aria-label={'Remover linha '+(i+1)} onClick={()=>void remove(r,i)}>Remover</Button>
            </div></td>
          </tr>)}
          {isNew&&renderDraft(draft!.row,'new:'+draft!.row.id)}
          {currentMissing&&<tr role="row"><td role="cell" colSpan={columns.length+1}>A linha não está mais disponível. {saveActions}</td></tr>}
        </tbody>
        {footer&&<tfoot role="rowgroup"><tr role="row">
          {columns.map((c,i)=>i===0&&footer[c.key]==null?<th role="rowheader" scope="row" key={c.key}>Total</th>:<td role="cell" key={c.key} headers={uid+'-h-'+c.key} className={c.type==='number'||c.type==='currency'?'ui-num':undefined}>
            <span className="ui-etable__mobile-label" aria-hidden="true">{c.header}</span><span className="ui-etable__value">{footer[c.key]}</span>
          </td>)}<td role="cell" headers={uid+'-actions'}/>
        </tr></tfoot>}
      </table>
    </div>
    {draft&&<p className="ui-field__hint">Tab navega pelos campos; Enter nos campos de texto ou Ctrl+Enter salva; Esc cancela.</p>}
    {message&&<p className="ui-field__error" role="alert">{message}</p>}
    <span role="status" className="ui-sr-only">{status}</span>
    {newRow&&<Button ref={addRef} variant="secondary" disabled={!!draft||busy} onClick={()=>{try{start(newRow(),null);}catch(error){setMessage(onError?.(error)??'Não foi possível criar uma nova linha.');}}} className="ui-etable__add"><PlusIcon aria-hidden="true"/> {addLabel}</Button>}
  </div>;
}

/** Controlada: edição imediata compatível, ou rascunho explícito por linha (editMode="row"). */
export function EditableTable<R extends {id:string}>(props:EditableTableProps<R>){
  return props.editMode==='row'?<RowEditableTable {...props}/>:<ImmediateEditableTable {...props}/>;
}
