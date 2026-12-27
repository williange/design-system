import type { Meta, StoryObj } from '@storybook/react-vite';
import { Alert, Amount, Avatar, AvatarGroup, Badge, Button, Card, KeyValueList, ProgressBar, Skeleton, StatusItem, StatusList } from '@williange/ui';

const meta: Meta = { title: 'Componentes/Retorno e estado' };
export default meta;
const col = { display: 'grid', gap: 16, maxWidth: 640 } as const;

/** Fica na tela até a pessoa agir (o Toast some sozinho). `warning`/`danger` são anunciados na hora. */
export const Avisos: StoryObj = {
  name: 'Alert',
  render: () => (
    <div style={col}>
      <h1 className="ds-h1">Alert</h1>
      <Alert tone="info" title="Prazo da declaração" action={<Button size="sm" variant="secondary">Ver datas</Button>}>A Receita costuma abrir o envio em março. Datas de exemplo.</Alert>
      <Alert tone="success" title="Backup feito">Seus dados foram salvos às 08:10.</Alert>
      <Alert tone="warning" title="Recibo sem CPF do médico" onDismiss={() => {}}>Sem o CPF, a despesa pode cair na malha.</Alert>
      <Alert tone="danger" title="Orçamento de Mercado estourou">Passou R$ 212,00 do limite de dezembro.</Alert>
      <Alert tone="neutral" variant="banner">Modo offline: as mudanças sobem quando a internet voltar.</Alert>
    </div>
  ),
};

/** `budget` muda sozinho: verde até 85%, amarelo até 100%, vermelho acima, com a palavra "passou". `goal` usa a cor de destaque (roxo no Somar). */
export const Progresso: StoryObj = {
  name: 'ProgressBar',
  render: () => (
    <div style={col}>
      <h1 className="ds-h1">ProgressBar</h1>
      <ProgressBar label="Mercado" tone="budget" value={640} max={1000} valueText="R$ 640 de R$ 1.000" />
      <ProgressBar label="Delivery" tone="budget" value={910} max={1000} valueText="R$ 910 de R$ 1.000" />
      <ProgressBar label="Lazer" tone="budget" value={1212} max={1000} valueText="R$ 1.212 de R$ 1.000" />
      <ProgressBar label="Meta: apartamento" tone="goal" value={18400} max={60000} valueText="R$ 18.400 de R$ 60.000" size="lg" />
      <ProgressBar label="Regulamentação" value={62} valueText marker={70} markerLabel="Corte da banca: 70%" />
      <ProgressBar aria-label="Questões respondidas" value={14} max={20} size="sm" />
    </div>
  ),
};

/** Checklist com estado em ícone + palavra (Em dia, Atenção, Falta). */
export const Checklist: StoryObj = {
  name: 'StatusList',
  render: () => (
    <Card style={{ maxWidth: 640 }}>
      <h1 className="ds-h1">Documentos do IRPF</h1>
      <StatusList>
        <StatusItem status="ok" title="Informe do banco" description="Recebido em 12/02" />
        <StatusItem status="attention" title="Recibos médicos" description="2 de 5 sem CPF do profissional" action={<Button size="sm" variant="secondary">Revisar</Button>} />
        <StatusItem status="missing" title="Informe da corretora" description="Costuma chegar até o fim de fevereiro" action={<Button size="sm">Enviar</Button>} />
        <StatusItem status="info" statusLabel="Opcional" title="Doações" />
      </StatusList>
    </Card>
  ),
};

/** Rótulo e valor num <dl>. `rows` pra resumos, `grid` pra fichas. `numeric` alinha dinheiro. */
export const RotuloValor: StoryObj = {
  name: 'KeyValueList',
  render: () => (
    <div style={{ ...col, gap: 24 }}>
      <h1 className="ds-h1">KeyValueList</h1>
      <Card><KeyValueList numeric items={[{ label: 'Rendimentos tributáveis', value: 'R$ 98.400,00' }, { label: 'Imposto retido', value: 'R$ 9.812,30' }, { label: 'Deduções', value: 'R$ 6.120,00', hint: 'Saúde e previdência' }, { label: 'Restituição estimada', value: 'R$ 1.020,40' }]} /></Card>
      <KeyValueList layout="grid" items={[{ label: 'Prova', value: 'Teórica ANAC' }, { label: 'Questões', value: '20 por matéria' }, { label: 'Aprovação', value: '70% em cada' }, { label: 'Tempo', value: '4 horas' }]} />
    </div>
  ),
};

/** Sinal tipográfico (+ e −) sempre, cor só reforça. `neutral` pra saldo e total. */
export const Valor: StoryObj = {
  name: 'Amount',
  render: () => (
    <div style={{ display: 'grid', gap: 12 }}>
      <h1 className="ds-h1">Amount</h1>
      <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'baseline' }}>
        <Amount cents={912000} /><Amount cents={-41237} /><Amount cents={0} /><Amount cents={346490} neutral size="lg" /><Amount cents={-8690} size="sm" />
      </div>
    </div>
  ),
};

/** Carregamento decorativo (marque o contêiner com aria-busy) e pessoas de um item. */
export const Pessoas: StoryObj = {
  name: 'Skeleton e AvatarGroup',
  render: () => (
    <div style={col}>
      <h1 className="ds-h1">Skeleton e AvatarGroup</h1>
      <Card role="group" aria-busy="true" aria-label="Carregando lançamentos">
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}><Skeleton circle width={40} /><Skeleton lines={2} /></div>
        <Skeleton height={120} />
      </Card>
      <div style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
        <AvatarGroup names={['Willian', 'Djessi']} />
        <AvatarGroup names={['Ana Lima', 'Bruno Reis', 'Carla Dias', 'Davi Souza', 'Eva Nunes', 'Fábio Melo']} max={3} size="sm" />
        <Avatar name="Willian G" size="lg" />
        <Badge tone="brand">Dividido</Badge>
      </div>
    </div>
  ),
};
