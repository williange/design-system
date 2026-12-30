import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge, BarList, Button, Card, CardDescription, CardHeader, CardTitle, Countdown, daysUntil, EditableTable, formatBRL, ShareBar, SpeechPlayer, StatCard, TicketCard, useCountdown } from '@williange/ui';
import { BarChart } from '@williange/ui/charts';
import { pistaIcons } from '@williange/ui/brands/pista';
import { useRef, useState } from 'react';
import { CATEGORIAS, SIMULADOS } from './samples';

const meta: Meta = { title: 'Componentes/Dados, tempo e mídia' };
export default meta;
const col = { display: 'grid', gap: 24, maxWidth: 720 } as const;

/** Partes de um total sem Recharts (leve pro celular). chart-1..4 do tema. */
export const Partes: StoryObj = {
  name: 'ShareBar',
  render: () => (
    <Card style={{ maxWidth: 520 }}>
      <h1 className="ds-h1">ShareBar</h1>
      <ShareBar label="Para onde foi o dinheiro em dezembro" items={CATEGORIAS} />
    </Card>
  ),
};

/** Barras horizontais leves, com linha de corte opcional. Pra Recharts, BarChart ganhou `orientation="horizontal"` e `reference`. */
export const Barras: StoryObj = {
  name: 'BarList e BarChart horizontal',
  render: () => (
    <div style={col}>
      <h1 className="ds-h1">Barras horizontais</h1>
      <Card>
        <BarList title="Acerto por matéria" target={{ value: 70, label: 'A linha marca os 70% de cada matéria' }} max={100} format={(v) => `${v}%`} toneByTarget
          items={[{ label: 'RPA', value: 80 }, { label: 'ESS', value: 65 }, { label: 'PSO', value: 85 }, { label: 'CGR', value: 75 }]} />
      </Card>
      <Card>
        <BarList title="Despesas dedutíveis" format={formatBRL} items={[{ label: 'Saúde', value: 4210 }, { label: 'Educação', value: 1800 }, { label: 'Previdência', value: 110 }]} />
      </Card>
      <Card>
        <BarChart title="Acertos no último simulado" description="20 questões por matéria" orientation="horizontal" reference={{ value: 14, label: 'Corte: 14' }} height={220}
          data={SIMULADOS} x="mat" series={[{ key: 'acertos', label: 'Acertos' }]} />
      </Card>
      <Card>
        <BarChart title="Gasto por mês" reference={{ value: 6000, label: 'Orçamento' }} format={formatBRL} height={200}
          data={[{ m: 'out', g: 6100 }, { m: 'nov', g: 5200 }, { m: 'dez', g: 5835 }]} x="m" series={[{ key: 'g', label: 'Gasto', color: 'danger' }]} />
      </Card>
    </div>
  ),
};

type Linha = { id: string; fonte: string; tipo: string; valor: number | null };
function Tabela() {
  const [rows, setRows] = useState<Linha[]>([
    { id: 'a', fonte: 'Empresa X Ltda', tipo: 'salario', valor: 9840000 },
    { id: 'b', fonte: 'Inquilino', tipo: 'aluguel', valor: 1440000 },
  ]);
  const total = rows.reduce((s, r) => s + (r.valor ?? 0), 0);
  return (
    <div style={col}>
      <h1 className="ds-h1">EditableTable</h1>
      <EditableTable<Linha> caption="Rendimentos de 2026" rows={rows} onRowsChange={setRows} minRows={1}
        newRow={() => ({ id: Math.random().toString(36).slice(2), fonte: '', tipo: '', valor: null })}
        columns={[
          { key: 'fonte', header: 'Fonte pagadora', placeholder: 'Nome', required: true },
          { key: 'tipo', header: 'Tipo', type: 'select', options: [{ value: 'salario', label: 'Salário' }, { value: 'aluguel', label: 'Aluguel' }, { value: 'outros', label: 'Outros' }] },
          { key: 'valor', header: 'Valor no ano', type: 'currency', width: '11rem' },
        ]}
        footer={{ valor: formatBRL(total / 100) }} />
      <p className="ds-meta">Cada campo tem nome próprio ("Valor no ano, linha 2"). Valores em centavos.</p>
    </div>
  );
}
/** Tabela de campos com adicionar e remover linha. Controlada: o app guarda as linhas. */
export const TabelaEditavel: StoryObj = { name: 'EditableTable', render: () => <Tabela /> };

/** Exemplo sintético; edição explícita, valores persistem só após Salvar. */
type Amostra = { id: string; item: string; qtd: number | null; valor: number | null; mes: string; status: string };
function TabelaPorLinha(){
  const [rows,setRows]=useState<Amostra[]>([
    {id:'demo-1',item:'Kit de demonstração',qtd:2.5,valor:123456,mes:'2027-01',status:'pronto'},
    {id:'demo-2',item:'Amostra azul',qtd:1,valor:4500,mes:'2027-02',status:'pendente'}
  ]);
  const next=useRef(3);
  return <div style={{display:'grid',gap:16,minWidth:0,maxWidth:1100}}>
    <h1 className="ds-h1">EditableTable por linha</h1>
    <p className="ds-meta">Amostras fictícias. Edite ou adicione uma linha, confirme em Salvar ou descarte em Cancelar. Em telas estreitas, os campos viram cartões com rótulos. Enter salva nos campos de texto; Esc cancela.</p>
    <EditableTable<Amostra> caption="Amostras de demonstração" rows={rows} onRowsChange={setRows}
      editMode="row" newRow={()=>({id:'demo-'+next.current++,item:'',qtd:null,valor:null,mes:'',status:'pendente'})}
      addLabel="Adicionar amostra" minRows={1}
      columns={[
        {key:'item',header:'Amostra',required:true,placeholder:'Nome da amostra'},
        {key:'qtd',header:'Quantidade',type:'number',min:0,step:'any',required:true,width:'9rem'},
        {key:'valor',header:'Valor',type:'currency',min:0,required:true,width:'10rem'},
        {key:'mes',header:'Mês',type:'month',width:'9rem'},
        {key:'status',header:'Situação',type:'select',required:true,width:'9rem',options:[{value:'pronto',label:'Pronto'},{value:'pendente',label:'Pendente'}],renderCell:r=><Badge tone={r.status==='pronto'?'success':'warning'}>{r.status==='pronto'?'Pronto':'Pendente'}</Badge>},
      ]}
      footer={{qtd:rows.reduce((n,r)=>n+(r.qtd??0),0),valor:formatBRL(rows.reduce((n,r)=>n+(r.valor??0),0)/100)}}/>
  </div>;
}
export const TabelaPorLinhaEditavel: StoryObj = {name:'EditableTable: edição por linha',render:()=> <TabelaPorLinha/>};

/** Degradê do tema com texto em `on-gradient` (corrige o painel claro do Pista) e botões `inverse`. */
export const Cartoes: StoryObj = {
  name: 'TicketCard e painéis',
  render: () => (
    <div style={{ ...col, maxWidth: 420 }}>
      <h1 className="ds-h1">TicketCard</h1>
      <TicketCard eyebrow="Cartão de embarque" tag="Banca" from="EST" to="CMS" routeIcon={<pistaIcons.plane width={20} height={20} />}
        title={`Faltam ${daysUntil('2027-02-07', new Date(2026, 11, 27))} dias`} meta="Prova em 07/02 (exemplo) · 14 de 20 por matéria" stub="Pista · 4 matérias"
        actions={<><Button size="sm" variant="inverse">Começar simulado</Button><Button size="sm" variant="inverse-outline">Ver plano</Button></>} />
      <StatCard variant="panel" label="Saldo de dezembro" value={formatBRL(3464.9)} delta={{ value: 0.18, label: 'vs. novembro' }} />
      <Card variant="panel">
        <CardHeader><CardTitle as="h2">Meta do mês batida</CardTitle><CardDescription>Você guardou R$ 1.200,00.</CardDescription></CardHeader>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><Button variant="inverse">Ver metas</Button><Button variant="inverse-outline">Dispensar</Button></div>
      </Card>
      <div data-surface="panel" style={{ background: 'var(--ds-color-panel)', color: 'var(--ds-color-on-panel)', padding: 20, borderRadius: 12, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button variant="inverse">Em painel liso</Button><Button variant="inverse-outline">Contorno</Button>
      </div>
    </div>
  ),
};

function Relogio() {
  const c = useCountdown(4 * 60 + 5);
  return (
    <div style={col}>
      <h1 className="ds-h1">Countdown</h1>
      <Card style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        <Countdown label="Tempo do simulado" remaining={c.remaining} total={4 * 60 + 5} warnAt={240} />
        <div style={{ display: 'flex', gap: 8 }}>
          {c.running ? <Button size="sm" variant="secondary" onClick={c.pause}>Pausar</Button> : <Button size="sm" onClick={c.start}>Começar</Button>}
          <Button size="sm" variant="ghost" onClick={() => c.reset()}>Zerar</Button>
        </div>
      </Card>
      <p className="ds-meta">O leitor de tela ouve só ao cruzar o aviso e no zero, não a cada segundo.</p>
    </div>
  );
}
/** Cronômetro regressivo (useCountdown + Countdown). `daysUntil` dá a contagem em dias. */
export const Tempo: StoryObj = { name: 'Countdown', render: () => <Relogio /> };

/** Lê a frase em voz alta pelo próprio navegador (Web Speech API). Sem custo, sem servidor. */
export const Voz: StoryObj = {
  name: 'SpeechPlayer',
  render: () => (
    <div style={{ ...col, maxWidth: 520 }}>
      <h1 className="ds-h1">SpeechPlayer</h1>
      <SpeechPlayer text="Ladies and gentlemen, please fasten your seatbelts." translation="Senhoras e senhores, apertem os cintos." />
      <SpeechPlayer text="Cabin crew, prepare for landing." hideText translation="Exercício: escreva o que ouviu." />
    </div>
  ),
};
