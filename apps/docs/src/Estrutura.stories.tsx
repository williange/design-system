import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Badge, Button, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, Dialog, DialogClose, DialogContent, DialogTrigger,
  Field, Input, Tabs, TabsContent, TabsList, TabsTrigger, Tooltip, useToast, icons,
} from '@williange/ui';

const meta: Meta = { title: 'Componentes/Estrutura' };
export default meta;

export const Cartoes: StoryObj = {
  name: 'Card',
  render: () => (
    <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))' }}>
      <Card>
        <CardHeader><CardTitle>Orçamento de dezembro</CardTitle><CardDescription>Atualizado hoje às 8h23</CardDescription></CardHeader>
        <CardContent>Faltam R$ 1.164,90 pro limite do mês.</CardContent>
        <CardFooter><Button variant="secondary" size="sm">Ver categorias</Button></CardFooter>
      </Card>
      <Card variant="raised"><CardHeader><CardTitle>Elevado</CardTitle><CardDescription>Em cima de outro cartão</CardDescription></CardHeader></Card>
      <Card variant="panel"><CardHeader><CardTitle>Painel</CardTitle><CardDescription>Degradê do tema, texto on-panel</CardDescription></CardHeader></Card>
    </div>
  ),
};

/** Título obrigatório, foco preso, Esc fecha. Abaixo de 560 px vira folha que sobe de baixo. */
export const Janela: StoryObj = {
  name: 'Dialog',
  render: () => (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
      <Dialog>
        <DialogTrigger asChild><Button variant="danger">Apagar lançamento</Button></DialogTrigger>
        <DialogContent size="sm" title="Apagar este lançamento?" description="Mercado Cestto, − R$ 412,37 em 08/12. Não dá pra desfazer."
          footer={<><DialogClose asChild><Button variant="secondary">Cancelar</Button></DialogClose><DialogClose asChild><Button variant="danger">Apagar</Button></DialogClose></>} />
      </Dialog>
      <Dialog>
        <DialogTrigger asChild><Button>Novo item</Button></DialogTrigger>
        <DialogContent title="Novo item no estoque" footer={<><DialogClose asChild><Button variant="secondary">Cancelar</Button></DialogClose><Button>Salvar</Button></>}>
          <div style={{ display: 'grid', gap: 12 }}>
            <Field label="Nome"><Input placeholder="Ex.: Arroz 5 kg" /></Field>
            <Field label="Quantidade mínima" hint="Avisa quando ficar abaixo"><Input type="number" defaultValue={2} /></Field>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  ),
};

export const Abas: StoryObj = {
  name: 'Tabs',
  render: () => (
    <div style={{ display: 'grid', gap: 32, maxWidth: 560 }}>
      <Tabs defaultValue="mes">
        <TabsList aria-label="Período"><TabsTrigger value="mes">Mês</TabsTrigger><TabsTrigger value="trimestre">Trimestre</TabsTrigger><TabsTrigger value="ano">Ano</TabsTrigger></TabsList>
        <TabsContent value="mes">Dezembro de 2026</TabsContent><TabsContent value="trimestre">Out a dez</TabsContent><TabsContent value="ano">2026</TabsContent>
      </Tabs>
      <Tabs defaultValue="banca">
        <TabsList variant="pill" aria-label="Estudo"><TabsTrigger value="banca">Banca ANAC</TabsTrigger><TabsTrigger value="ingles">Inglês</TabsTrigger><TabsTrigger value="entrevista" disabled>Entrevista</TabsTrigger></TabsList>
        <TabsContent value="banca">4 matérias, 20 questões cada.</TabsContent><TabsContent value="ingles">Frases de bordo com áudio.</TabsContent>
      </Tabs>
    </div>
  ),
};

function Avisos() {
  const { toast } = useToast();
  return (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
      <Button onClick={() => toast({ title: 'Lançamento salvo', tone: 'success', action: { label: 'Desfazer', altText: 'Desfazer o lançamento salvo', onClick: () => {} } })}>Sucesso com ação</Button>
      <Button variant="secondary" onClick={() => toast({ title: 'Importação falhou', description: 'O arquivo OFX não tem transações.', tone: 'danger' })}>Erro</Button>
      <Button variant="secondary" onClick={() => toast({ title: 'Arroz abaixo do mínimo', description: 'Restam 1 de 2.', tone: 'info' })}>Info</Button>
      <Button variant="ghost" onClick={() => toast({ title: 'Sincronizado agora' })}>Neutro</Button>
    </div>
  );
}
/** Canto inferior direito; no topo no celular. Erro é anunciado na hora (type="foreground"). Arraste pra direita pra fechar. */
export const Avisos_: StoryObj = { name: 'Toast', render: () => <Avisos /> };

export const Dica: StoryObj = {
  name: 'Tooltip',
  render: () => (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center', paddingTop: 48 }}>
      <span>Saldo previsto</span>
      <Tooltip content="Entradas menos saídas agendadas até o fim do mês">
        <button className="ui-icon-btn" aria-label="O que é saldo previsto"><icons.InfoIcon /></button>
      </Tooltip>
      <Tooltip content="Sem conexão; mostra o último dado salvo" side="bottom"><Badge tone="warning" tabIndex={0}>Offline</Badge></Tooltip>
    </div>
  ),
};
