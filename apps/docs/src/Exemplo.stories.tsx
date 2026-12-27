import type { Meta, StoryObj } from '@storybook/react-vite';

const meta: Meta = { title: 'Exemplo/Tela com tokens' };
export default meta;

/** Só pra ver os tokens juntos. Os componentes de verdade (Radix) vêm na próxima etapa. */
export const Painel: StoryObj = {
  render: () => (
    <div style={{ display: 'grid', gap: 16, maxWidth: 420 }}>
      <div style={{ background: 'linear-gradient(135deg, var(--ds-color-gradient-start), var(--ds-color-gradient-end))', color: 'var(--ds-color-on-panel)', borderRadius: 'var(--ds-radius-lg)', padding: 20 }}>
        <div style={{ fontSize: 'var(--ds-type-eyebrow-size)', fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', opacity: .85 }}>Resumo de dezembro</div>
        <div style={{ fontFamily: 'var(--ds-font-display)', fontWeight: 'var(--ds-weight-display)' as any, fontSize: 'var(--ds-type-title-size)', lineHeight: 'var(--ds-type-title-line)', marginTop: 6, fontVariantNumeric: 'tabular-nums' }}>R$ 3.284,90</div>
      </div>
      <div className="ds-card">
        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Entrou</span><strong style={{ color: 'var(--ds-color-success)', fontVariantNumeric: 'tabular-nums' }}>+ R$ 9.120,00</strong></div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}><span>Saiu</span><strong style={{ color: 'var(--ds-color-danger)', fontVariantNumeric: 'tabular-nums' }}>− R$ 5.835,10</strong></div>
        <div style={{ display: 'flex', gap: 6, marginTop: 16, height: 10 }}>
          {[38, 24, 22, 16].map((w, i) => <div key={i} style={{ flex: w, background: `var(--ds-color-chart-${i + 1})`, borderRadius: 4 }} />)}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {[['success', 'Em dia'], ['warning', 'Vence logo'], ['danger', 'Estourou'], ['info', 'Abaixo do mínimo']].map(([k, l]) => (
          <span key={k} style={{ background: `var(--ds-color-${k}-bg)`, color: `var(--ds-color-${k})`, borderRadius: 'var(--ds-radius-pill)', padding: '4px 10px', fontSize: 'var(--ds-type-meta-size)', fontWeight: 600 }}>{l}</span>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <button className="ds-btn">Salvar</button>
        <button className="ds-btn sec">Cancelar</button>
      </div>
    </div>
  ),
};
